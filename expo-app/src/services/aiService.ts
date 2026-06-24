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
  switch (response.status) {
    case 401:
      return 'Invalid API key. Check it in Settings.';
    case 429:
      return 'Rate limited. Please wait a moment and try again.';
    default:
      return `API error (${response.status}). ${detail}`.trim();
  }
}
