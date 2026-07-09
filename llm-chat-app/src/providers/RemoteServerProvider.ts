import { ChatMessage, LLMError, LLMProvider, ModelInfo, StreamChatOptions, StreamHandle } from '../types/llm';

const CONNECT_TIMEOUT_MS = 15000;
/** If no bytes arrive for this long mid-stream, treat the server as stalled. */
const STREAM_STALL_TIMEOUT_MS = 20000;

interface RemoteServerConfig {
  baseUrl: string;
  token?: string | null;
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, '');
}

function httpError(status: number, baseUrl: string): LLMError {
  if (status === 404 || status === 405) {
    return new LLMError(
      `Server at ${baseUrl} doesn't support the OpenAI-compatible API at this URL.`,
      'unsupported',
    );
  }
  if (status === 401 || status === 403) {
    return new LLMError('Server rejected the request — check the access token in this profile.', 'http');
  }
  return new LLMError(`Server returned an error (HTTP ${status}).`, 'http');
}

function connectionError(baseUrl: string): LLMError {
  return new LLMError(
    `Could not reach server at ${baseUrl} — check the device is on the same network and the URL is correct.`,
    'no-connection',
  );
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Talks to any local LLM server that implements the OpenAI-compatible
 * `/v1/chat/completions` + `/v1/models` API — this covers Ollama, LM Studio,
 * llama.cpp server, and koboldcpp with a single client.
 */
export class RemoteServerProvider implements LLMProvider {
  readonly id = 'remote-openai-compat';
  private readonly baseUrl: string;
  private readonly token: string | null;

  constructor(config: RemoteServerConfig) {
    this.baseUrl = normalizeBaseUrl(config.baseUrl);
    this.token = config.token && config.token.trim().length > 0 ? config.token.trim() : null;
  }

  private authHeaders(): Record<string, string> {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  async testConnection(): Promise<void> {
    await this.listModels();
  }

  async listModels(): Promise<ModelInfo[]> {
    const url = `${this.baseUrl}/v1/models`;
    let response: Response;
    try {
      response = await fetchWithTimeout(
        url,
        { method: 'GET', headers: this.authHeaders() },
        CONNECT_TIMEOUT_MS,
      );
    } catch {
      throw connectionError(this.baseUrl);
    }
    if (!response.ok) {
      throw httpError(response.status, this.baseUrl);
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      throw new LLMError(
        `Server at ${this.baseUrl} didn't return valid JSON from /v1/models.`,
        'unsupported',
      );
    }

    const list = Array.isArray((data as { data?: unknown[] })?.data)
      ? (data as { data: Array<{ id?: unknown }> }).data
      : [];
    return list
      .filter((m): m is { id: string } => typeof m?.id === 'string')
      .map((m) => ({ id: m.id, label: m.id }));
  }

  /**
   * Streams a reply via `/v1/chat/completions` (`stream: true`).
   *
   * Uses XMLHttpRequest rather than fetch: React Native's fetch does not
   * expose a readable `response.body`, but XHR's `onprogress` gives us the
   * growing `responseText`, which we parse as Server-Sent Events (the same
   * shape OpenAI-compatible servers use: `data: {...}\n\n`, terminated by
   * `data: [DONE]`).
   */
  streamChat({ model, messages, onToken }: StreamChatOptions): StreamHandle {
    const url = `${this.baseUrl}/v1/chat/completions`;
    const baseUrl = this.baseUrl;

    let resolveFn!: (value: string) => void;
    let rejectFn!: (reason: unknown) => void;
    const promise = new Promise<string>((resolve, reject) => {
      resolveFn = resolve;
      rejectFn = reject;
    });

    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Content-Type', 'application/json');
    for (const [key, value] of Object.entries(this.authHeaders())) {
      xhr.setRequestHeader(key, value);
    }

    let processed = 0; // chars of responseText already parsed
    let buffer = '';
    let full = '';
    let settled = false;
    let stallTimer: ReturnType<typeof setTimeout> | null = null;

    function clearStallTimer() {
      if (stallTimer) {
        clearTimeout(stallTimer);
        stallTimer = null;
      }
    }

    function settle(fn: () => void) {
      if (settled) return;
      settled = true;
      clearStallTimer();
      fn();
    }

    function resetStallTimer() {
      clearStallTimer();
      stallTimer = setTimeout(() => {
        settle(() => {
          xhr.abort();
          rejectFn(new LLMError("No response from server — check it's still running.", 'timeout'));
        });
      }, STREAM_STALL_TIMEOUT_MS);
    }

    function handleEvent(block: string) {
      const dataLine = block.split('\n').find((l) => l.startsWith('data:'));
      if (!dataLine) return;
      const payload = dataLine.slice(5).trim();
      if (payload.length === 0 || payload === '[DONE]') return;

      let evt: any;
      try {
        evt = JSON.parse(payload);
      } catch {
        return;
      }

      const delta = evt?.choices?.[0]?.delta?.content;
      if (typeof delta === 'string' && delta.length > 0) {
        full += delta;
        onToken(delta);
      }

      const errMsg = evt?.error?.message;
      if (typeof errMsg === 'string') {
        settle(() => {
          xhr.abort();
          rejectFn(new LLMError(errMsg, 'http'));
        });
      }
    }

    xhr.onprogress = () => {
      if (settled) return;
      resetStallTimer();
      buffer += xhr.responseText.slice(processed);
      processed = xhr.responseText.length;
      let sep: number;
      while ((sep = buffer.indexOf('\n\n')) !== -1) {
        handleEvent(buffer.slice(0, sep));
        buffer = buffer.slice(sep + 2);
      }
    };

    xhr.onload = () => {
      if (settled) return;
      if (xhr.status >= 400) {
        settle(() => rejectFn(httpError(xhr.status, baseUrl)));
        return;
      }
      if (buffer.trim().length > 0) handleEvent(buffer);
      settle(() => resolveFn(full));
    };

    xhr.onerror = () => {
      settle(() => rejectFn(connectionError(baseUrl)));
    };

    resetStallTimer();
    xhr.send(
      JSON.stringify({
        model,
        messages: messages satisfies ChatMessage[],
        stream: true,
      }),
    );

    return {
      promise,
      abort: () => {
        settle(() => {
          xhr.abort();
          rejectFn(new LLMError('Stopped by user.', 'aborted'));
        });
      },
    };
  }
}
