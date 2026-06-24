import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/chat_message.dart';

/// Talks to the Claude Messages API for the in-app AI assistant.
///
/// Dart has no official Anthropic SDK, so this calls the REST endpoint
/// directly. The model is Claude Opus 4.8 (`claude-opus-4-8`).
///
/// SECURITY NOTE: calling the API directly from a mobile client embeds the
/// user's API key on-device. That's fine for a personal build or while
/// prototyping, but for a shipped app you should proxy these requests through
/// a backend you control so the key never reaches the device. See README.
class AiService {
  static const String _endpoint = 'https://api.anthropic.com/v1/messages';
  static const String _model = 'claude-opus-4-8';
  static const String _apiVersion = '2023-06-01';

  static const String _systemPrompt =
      'You are a senior pair-programmer embedded in a mobile code editor called '
      'Visual Code. Help the user write, debug, and understand code. When the '
      'user shares code, reference it directly. Keep answers focused and show '
      'runnable snippets. Use markdown code fences with a language tag.';

  /// Sends the conversation to Claude and returns the assistant's reply text.
  ///
  /// Pass the active editor [codeContext] (and its [language]) so the model can
  /// reason about what the user is working on.
  Future<String> sendMessage({
    required String apiKey,
    required List<ChatMessage> history,
    String? codeContext,
    String? language,
  }) async {
    if (apiKey.trim().isEmpty) {
      throw const AiException(
        'No API key set. Add your Anthropic API key in Settings to use the assistant.',
      );
    }

    final messages = <Map<String, dynamic>>[];

    // Inject the current editor contents as leading context, if present.
    if (codeContext != null && codeContext.trim().isNotEmpty) {
      messages.add({
        'role': 'user',
        'content':
            'Here is the code I currently have open (${language ?? 'unknown'}):\n\n'
            '```\n$codeContext\n```',
      });
      messages.add({
        'role': 'assistant',
        'content': 'Got it — I can see your code. What would you like to do?',
      });
    }

    messages.addAll(history.map((m) => m.toApiJson()));

    try {
      final response = await http
          .post(
            Uri.parse(_endpoint),
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': apiKey,
              'anthropic-version': _apiVersion,
            },
            body: jsonEncode({
              'model': _model,
              'max_tokens': 4096,
              'system': _systemPrompt,
              'messages': messages,
            }),
          )
          .timeout(const Duration(seconds: 60));

      if (response.statusCode != 200) {
        throw AiException(_describeError(response.statusCode, response.body));
      }

      final data = jsonDecode(response.body) as Map<String, dynamic>;

      // A refusal stop_reason returns 200 with safety details — surface it.
      if (data['stop_reason'] == 'refusal') {
        return '(The assistant declined to answer this request.)';
      }

      final content = data['content'] as List<dynamic>?;
      if (content == null) return '(empty response)';

      final buffer = StringBuffer();
      for (final block in content) {
        if (block is Map && block['type'] == 'text') {
          buffer.write(block['text'] as String? ?? '');
        }
      }
      final text = buffer.toString().trim();
      return text.isEmpty ? '(empty response)' : text;
    } on AiException {
      rethrow;
    } catch (e) {
      throw AiException('Request failed: $e');
    }
  }

  String _describeError(int status, String body) {
    String detail = '';
    try {
      final data = jsonDecode(body) as Map<String, dynamic>;
      detail = (data['error']?['message'] as String?) ?? '';
    } catch (_) {}
    switch (status) {
      case 401:
        return 'Invalid API key. Check it in Settings.';
      case 429:
        return 'Rate limited. Please wait a moment and try again.';
      default:
        return 'API error ($status). ${detail.isNotEmpty ? detail : ''}'.trim();
    }
  }
}

class AiException implements Exception {
  final String message;
  const AiException(this.message);
  @override
  String toString() => message;
}
