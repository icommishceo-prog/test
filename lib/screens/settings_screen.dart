import 'package:flutter/material.dart';

import '../services/settings_store.dart';
import '../theme.dart';

/// Lets the user store their Anthropic API key for the AI assistant.
class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final _settings = SettingsStore();
  final _keyController = TextEditingController();
  bool _obscured = true;
  bool _loaded = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final key = await _settings.getApiKey();
    setState(() {
      _keyController.text = key;
      _loaded = true;
    });
  }

  Future<void> _save() async {
    await _settings.setApiKey(_keyController.text.trim());
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Saved')),
    );
  }

  @override
  void dispose() {
    _keyController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: !_loaded
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                const Text('Anthropic API Key',
                    style: TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),
                const SizedBox(height: 8),
                const Text(
                  'Required for the AI assistant. Get one at console.anthropic.com. '
                  'The key is stored only on this device.',
                  style: TextStyle(color: AppTheme.textMuted, fontSize: 13),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _keyController,
                  obscureText: _obscured,
                  decoration: InputDecoration(
                    hintText: 'sk-ant-…',
                    suffixIcon: IconButton(
                      icon: Icon(
                          _obscured ? Icons.visibility : Icons.visibility_off),
                      onPressed: () => setState(() => _obscured = !_obscured),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                ElevatedButton(onPressed: _save, child: const Text('Save')),
                const SizedBox(height: 24),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppTheme.surfaceAlt,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Icon(Icons.info_outline,
                          size: 18, color: AppTheme.textMuted),
                      SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'For a production app, route AI requests through your own '
                          'backend instead of embedding the key on-device.',
                          style: TextStyle(
                              color: AppTheme.textMuted, fontSize: 12.5),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
    );
  }
}
