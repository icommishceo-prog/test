import * as SecureStore from 'expo-secure-store';

const API_KEY = 'anthropic_api_key';

/** Securely stores the user's Anthropic API key on-device (Keychain/Keystore). */
export const settingsStore = {
  async getApiKey(): Promise<string> {
    try {
      return (await SecureStore.getItemAsync(API_KEY)) ?? '';
    } catch {
      return '';
    }
  },

  async setApiKey(value: string): Promise<void> {
    if (value.trim().length === 0) {
      await SecureStore.deleteItemAsync(API_KEY);
    } else {
      await SecureStore.setItemAsync(API_KEY, value.trim());
    }
  },
};
