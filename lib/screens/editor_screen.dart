import 'package:code_text_field/code_text_field.dart';
import 'package:flutter/material.dart';
import 'package:flutter_highlight/themes/atom-one-dark.dart';

import '../editor_languages.dart';
import '../models/language.dart';
import '../services/code_runner.dart';
import '../services/settings_store.dart';
import '../theme.dart';
import 'ai_chat_screen.dart';
import 'settings_screen.dart';

/// The home screen: a code editor, a language picker, a run button, and a
/// terminal output pane. The AI assistant opens as a bottom sheet.
class EditorScreen extends StatefulWidget {
  const EditorScreen({super.key});

  @override
  State<EditorScreen> createState() => _EditorScreenState();
}

class _EditorScreenState extends State<EditorScreen> {
  final _runner = CodeRunner();
  final _settings = SettingsStore();

  late CodeController _controller;
  Language _language = Language.all.first;

  RunResult? _result;
  bool _running = false;

  @override
  void initState() {
    super.initState();
    _controller = CodeController(
      text: _language.starterCode,
      language: highlightModes[_language.highlightId],
    );
    _restoreSession();
  }

  Future<void> _restoreSession() async {
    final session = await _settings.loadSession();
    if (session.code != null && session.language != null) {
      final lang = Language.byName(session.language!);
      setState(() {
        _language = lang;
        _controller.language = highlightModes[lang.highlightId];
        _controller.text = session.code!;
      });
    }
  }

  @override
  void dispose() {
    _settings.saveSession(code: _controller.text, language: _language.name);
    _controller.dispose();
    super.dispose();
  }

  void _changeLanguage(Language lang) {
    setState(() {
      // Only replace the buffer with starter code if it's untouched.
      final isPristine = _controller.text.trim().isEmpty ||
          _controller.text == _language.starterCode;
      _language = lang;
      _controller.language = highlightModes[lang.highlightId];
      if (isPristine) _controller.text = lang.starterCode;
    });
  }

  Future<void> _run() async {
    setState(() {
      _running = true;
      _result = null;
    });
    final result = await _runner.run(
      language: _language,
      code: _controller.text,
    );
    if (!mounted) return;
    setState(() {
      _running = false;
      _result = result;
    });
  }

  void _openAssistant() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => AiChatScreen(
        codeContext: _controller.text,
        language: _language.name,
      ),
    );
  }

  void _openSettings() {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => const SettingsScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            const Icon(Icons.code, size: 20),
            const SizedBox(width: 8),
            const Text('Visual Code',
                style: TextStyle(fontWeight: FontWeight.w600)),
          ],
        ),
        actions: [
          _LanguagePicker(current: _language, onChanged: _changeLanguage),
          IconButton(
            icon: const Icon(Icons.settings_outlined),
            onPressed: _openSettings,
            tooltip: 'Settings',
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(flex: 3, child: _buildEditor()),
          const Divider(height: 1),
          Expanded(flex: 2, child: _buildTerminal()),
        ],
      ),
      floatingActionButton: Padding(
        padding: const EdgeInsets.only(bottom: 56),
        child: FloatingActionButton.extended(
          heroTag: 'ai',
          onPressed: _openAssistant,
          backgroundColor: AppTheme.surfaceAlt,
          icon: const Icon(Icons.auto_awesome, color: AppTheme.accent),
          label: const Text('Ask AI'),
        ),
      ),
      bottomNavigationBar: _buildRunBar(),
    );
  }

  Widget _buildEditor() {
    return Container(
      color: AppTheme.background,
      child: CodeTheme(
        data: CodeThemeData(styles: atomOneDarkTheme),
        child: SingleChildScrollView(
          child: CodeField(
            controller: _controller,
            textStyle:
                const TextStyle(fontFamily: AppTheme.monoFont, fontSize: 14),
            gutterStyle: const GutterStyle(
              textStyle: TextStyle(color: AppTheme.textMuted, fontSize: 12),
            ),
            background: AppTheme.background,
          ),
        ),
      ),
    );
  }

  Widget _buildTerminal() {
    return Container(
      width: double.infinity,
      color: const Color(0xFF0A0D11),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            color: AppTheme.surface,
            child: Row(
              children: [
                const Icon(Icons.terminal, size: 16, color: AppTheme.textMuted),
                const SizedBox(width: 8),
                const Text('Output',
                    style: TextStyle(
                        color: AppTheme.textMuted,
                        fontWeight: FontWeight.w600,
                        fontSize: 13)),
                const Spacer(),
                if (_result?.exitCode != null)
                  Text('exit ${_result!.exitCode}',
                      style: TextStyle(
                          color: _result!.exitCode == 0
                              ? Colors.greenAccent
                              : Colors.redAccent,
                          fontSize: 12)),
              ],
            ),
          ),
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Text(
                _running
                    ? 'Running…'
                    : (_result?.combinedOutput ??
                        'Press Run to execute your code.'),
                style: const TextStyle(
                  fontFamily: AppTheme.monoFont,
                  fontSize: 13,
                  color: AppTheme.textPrimary,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildRunBar() {
    return SafeArea(
      child: Container(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
        color: AppTheme.surface,
        child: Row(
          children: [
            Expanded(
              child: ElevatedButton.icon(
                onPressed: _running ? null : _run,
                icon: _running
                    ? const SizedBox(
                        width: 16,
                        height: 16,
                        child: CircularProgressIndicator(
                            strokeWidth: 2, color: Colors.white),
                      )
                    : const Icon(Icons.play_arrow),
                label: Text(_running ? 'Running…' : 'Run ${_language.name}'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _LanguagePicker extends StatelessWidget {
  final Language current;
  final ValueChanged<Language> onChanged;

  const _LanguagePicker({required this.current, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return PopupMenuButton<Language>(
      tooltip: 'Language',
      onSelected: onChanged,
      color: AppTheme.surfaceAlt,
      itemBuilder: (_) => Language.all
          .map((l) => PopupMenuItem(value: l, child: Text(l.name)))
          .toList(),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        margin: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(
          color: AppTheme.surfaceAlt,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          children: [
            Text(current.name,
                style: const TextStyle(fontSize: 13, color: AppTheme.textPrimary)),
            const Icon(Icons.arrow_drop_down, size: 18),
          ],
        ),
      ),
    );
  }
}
