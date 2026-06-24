export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const ENDPOINT = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-opus-4-8';
const API_VERSION = '2023-06-01';

const SYSTEM_PROMPT =
  'You are a senior pair-programmer embedded in a mobile code editor called ' +
  'Visual Code. Help the user write, debug, and understand code. When the user ' +
  'shares their open file, reference it directly. Keep answers focused and show ' +
  'runnable snippets using markdown code fences with a language tag.';

export class AiError extends Error {}

interface SendOptions {
  apiKey: string;
  history: ChatMessage[];
  codeContext?: string;
  language?: string;
}

/** Builds the `messages` array, prepending the open file as context once. */
function buildMessages({
  history,
  codeContext,
  language,
}: Pick<SendOptions, 'history' | 'codeContext' | 'language'>): ChatMessage[] {
  const messages: ChatMessage[] = [];
  if (codeContext && codeContext.trim().length > 0) {
    messages.push({
      role: 'user',
      content:
        `Here is the code I currently have open (${language ?? 'unknown'}):\n\n` +
        '```\n' + codeContext + '\n```',
    });
    messages.push({
      role: 'assistant',
      content: 'Got it — I can see your code. What would you like to do?',
    });
  }
  messages.push(...history);
  return messages;
}

interface StreamOptions extends SendOptions {
  /** Called with each incremental chunk of assistant text. */
  onDelta: (text: string) => void;
}

/**
 * Streams a reply token-by-token via the Messages API (`stream: true`).
 *
 * Uses XMLHttpRequest rather than fetch: React Native's fetch does not expose
 * a readable `response.body`, but XHR's `onprogress` gives us the growing
 * `responseText`, which we parse as Server-Sent Events.
 *
 * Resolves with the full concatenated text once the stream ends.
 */
export function streamMessage({
  apiKey,
  history,
  codeContext,
  language,
  onDelta,
}: StreamOptions): Promise<string> {
  if (apiKey.trim().length === 0) {
    return Promise.reject(
      new AiError(
        'No API key set. Add your Anthropic API key in Settings to use the assistant.',
      ),
    );
  }

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', ENDPOINT);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('x-api-key', apiKey);
    xhr.setRequestHeader('anthropic-version', API_VERSION);

    let processed = 0; // chars of responseText already parsed
    let buffer = '';
    let full = '';
    let failed = false;

    function handleEvent(block: string) {
      // An SSE event is a set of lines; we only need the `data:` payload.
      const dataLine = block
        .split('\n')
        .find((l) => l.startsWith('data:'));
      if (!dataLine) return;
      const payload = dataLine.slice(5).trim();
      if (payload.length === 0) return;
      let evt: any;
      try {
        evt = JSON.parse(payload);
      } catch {
        return;
      }
      if (evt.type === 'content_block_delta' && evt.delta?.type === 'text_delta') {
        full += evt.delta.text;
        onDelta(evt.delta.text);
      } else if (evt.type === 'error') {
        failed = true;
        reject(new AiError(evt.error?.message ?? 'Streaming error.'));
        xhr.abort();
      }
    }

    xhr.onprogress = () => {
      if (xhr.status >= 400 || failed) return; // error body handled in onload
      buffer += xhr.responseText.slice(processed);
      processed = xhr.responseText.length;
      let sep: number;
      while ((sep = buffer.indexOf('\n\n')) !== -1) {
        handleEvent(buffer.slice(0, sep));
        buffer = buffer.slice(sep + 2);
      }
    };

    xhr.onload = () => {
      if (failed) return;
      if (xhr.status >= 400) {
        let detail = '';
        try {
          detail = JSON.parse(xhr.responseText)?.error?.message ?? '';
        } catch {
          // ignore
        }
        reject(new AiError(httpErrorMessage(xhr.status, detail)));
        return;
      }
      if (buffer.trim().length > 0) handleEvent(buffer);
      resolve(full.trim().length > 0 ? full : '(empty response)');
    };

    xhr.onerror = () => {
      if (!failed) reject(new AiError('Network error during streaming.'));
    };

    xhr.send(
      JSON.stringify({
        model: MODEL,
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        stream: true,
        messages: buildMessages({ history, codeContext, language }),
      }),
    );
  });
}

function httpErrorMessage(status: number, detail: string): string {
  switch (status) {
    case 401:
      return 'Invalid API key. Check it in Settings.';
    case 429:
      return 'Rate limited. Please wait a moment and try again.';
    default:
      return `API error (${status}). ${detail}`.trim();
  }
}

/**
 * Calls the Claude Messages API (model {@link MODEL}). Dart/RN have no official
 * Anthropic SDK, so this hits the REST endpoint directly.
 *
 * SECURITY: this embeds the key on-device. Fine for a personal build; for a
 * shipped app, point ENDPOINT at your own backend proxy that holds the key.
 */
export async function sendMessage({
  apiKey,
  history,
  codeContext,
  language,
}: SendOptions): Promise<string> {
  if (apiKey.trim().length === 0) {
    throw new AiError(
      'No API key set. Add your Anthropic API key in Settings to use the assistant.',
    );
  }

  const messages = buildMessages({ history, codeContext, language });

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': API_VERSION,
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages,
      }),
    });
  } catch (e) {
    throw new AiError(`Network error: ${String(e)}`);
  }

  if (!response.ok) {
    throw new AiError(await describeError(response));
  }

  const data = await response.json();
  if (data.stop_reason === 'refusal') {
    return '(The assistant declined to answer this request.)';
  }

  const blocks: Array<{ type?: string; text?: string }> = data.content ?? [];
  const text = blocks
    .filter((b) => b.type === 'text')
    .map((b) => b.text ?? '')
    .join('')
    .trim();
  return text.length > 0 ? text : '(empty response)';
}

async function describeError(response: Response): Promise<string> {
  let detail = '';
  try {
    const data = await response.json();
    detail = data?.error?.message ?? '';
  } catch {
    // ignore
  }
  return httpErrorMessage(response.status, detail);
}
