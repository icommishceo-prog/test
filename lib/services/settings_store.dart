import 'package:shared_preferences/shared_preferences.dart';

/// Lightweight local persistence for user settings and the last edit session.
class SettingsStore {
  static const _kApiKey = 'anthropic_api_key';
  static const _kLastCode = 'last_code';
  static const _kLastLanguage = 'last_language';

  Future<String> getApiKey() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_kApiKey) ?? '';
  }

  Future<void> setApiKey(String value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kApiKey, value);
  }

  Future<void> saveSession({
    required String code,
    required String language,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kLastCode, code);
    await prefs.setString(_kLastLanguage, language);
  }

  Future<({String? code, String? language})> loadSession() async {
    final prefs = await SharedPreferences.getInstance();
    return (
      code: prefs.getString(_kLastCode),
      language: prefs.getString(_kLastLanguage),
    );
  }
}
