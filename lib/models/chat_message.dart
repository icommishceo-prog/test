/// A single message in the AI assistant conversation.
class ChatMessage {
  final String role; // "user" or "assistant"
  final String content;

  const ChatMessage({required this.role, required this.content});

  bool get isUser => role == 'user';

  Map<String, dynamic> toApiJson() => {'role': role, 'content': content};
}
