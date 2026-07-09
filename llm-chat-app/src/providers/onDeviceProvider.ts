import { LLMError, LLMProvider, ModelInfo, StreamChatOptions, StreamHandle } from '../types/llm';

/**
 * Reserved integration point for fully on-device inference (no server
 * required). Not implemented yet — see the plan's "Future work" section.
 * When built, this will wrap `react-native-executorch` behind the same
 * `LLMProvider` interface, which requires a custom Dev Client / EAS Build
 * rather than plain Expo Go.
 */
export class OnDeviceProvider implements LLMProvider {
  readonly id = 'on-device';

  async testConnection(): Promise<void> {
    throw new LLMError('On-device inference is not yet available — coming in a future update.', 'not-implemented');
  }

  async listModels(): Promise<ModelInfo[]> {
    throw new LLMError('On-device inference is not yet available — coming in a future update.', 'not-implemented');
  }

  streamChat(_opts: StreamChatOptions): StreamHandle {
    const error = new LLMError(
      'On-device inference is not yet available — coming in a future update.',
      'not-implemented',
    );
    return {
      promise: Promise.reject(error),
      abort: () => {},
    };
  }
}
