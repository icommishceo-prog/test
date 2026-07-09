export interface ModelInfo {
  id: string;
  label?: string;
}

export type ChatRole = 'system' | 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface StreamChatOptions {
  model: string;
  messages: ChatMessage[];
  onToken: (delta: string) => void;
}

export interface StreamHandle {
  /** Resolves with the full concatenated assistant text once the stream ends. */
  promise: Promise<string>;
  /** Aborts the in-flight request; the promise then rejects with LLMError('aborted'). */
  abort: () => void;
}

export class LLMError extends Error {
  constructor(
    message: string,
    public readonly kind:
      | 'no-connection'
      | 'timeout'
      | 'unsupported'
      | 'http'
      | 'aborted'
      | 'not-implemented' = 'http',
  ) {
    super(message);
    this.name = 'LLMError';
  }
}

export interface LLMProvider {
  readonly id: string;
  testConnection(): Promise<void>;
  listModels(): Promise<ModelInfo[]>;
  streamChat(opts: StreamChatOptions): StreamHandle;
}
