import { LLMProvider } from '../types/llm';
import { ServerProfile } from '../types/models';
import { RemoteServerProvider } from './RemoteServerProvider';

/**
 * Single switch point for choosing an LLMProvider implementation. Today this
 * always returns a RemoteServerProvider; adding on-device selection later
 * (e.g. based on a per-profile or app-wide setting) is a change confined to
 * this function.
 */
export function getProviderForProfile(profile: ServerProfile, token: string | null): LLMProvider {
  return new RemoteServerProvider({ baseUrl: profile.baseUrl, token });
}
