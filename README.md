# Visual Code

> **Two implementations live in this repo.** The current direction is the **React Native / Expo** app in [`expo-app/`](./expo-app) (Editor + AI assistant MVP). This root is an earlier **Flutter** prototype (editor + code runner + AI). Pick one and delete the other once you've decided — they're independent.

---

A cross-platform **mobile code editor & development environment** — write, run, and get AI help on code from your phone. Built with Flutter, inspired by the "Visual Code" iOS app.

<p align="center"><em>Editor · Multi-language runner · Claude-powered AI assistant</em></p>

## Features

- ✍️ **Code editor** with syntax highlighting and line numbers (`code_text_field`)
- ▶️ **Run code** in 9 languages — Python, JavaScript, TypeScript, C, C++, Java, Go, Rust, Ruby — via the [Piston](https://github.com/engineer-man/piston) execution API, with a terminal-style output pane
- 🤖 **AI assistant** powered by **Claude Opus 4.8** — explains bugs, refactors, and generates code; your open file is shared as context automatically
- 💾 **Session persistence** — your code and language are restored on relaunch
- 🌙 Dark, editor-first UI

## Project structure

```
lib/
  main.dart                 App entry point
  theme.dart                Dark theme + colors
  editor_languages.dart     highlight-grammar map for the editor
  models/
    language.dart           Supported languages + Piston/highlight mappings
    chat_message.dart       AI chat message model
  services/
    code_runner.dart        Executes code via the Piston API
    ai_service.dart         Calls the Claude Messages API
    settings_store.dart     Local persistence (API key + last session)
  screens/
    editor_screen.dart      Editor + language picker + run + terminal
    ai_chat_screen.dart     AI assistant bottom sheet
    settings_screen.dart    API key entry
test/
  code_runner_test.dart     Unit tests for models/run-result logic
```

## Getting started

This environment is Linux-only and has no Flutter toolchain, so the project was scaffolded by hand. To build and run it:

1. **Install Flutter** — https://docs.flutter.dev/get-started/install (Flutter 3.19+ / Dart 3.3+)

2. **Generate the native platform folders.** This repo contains the Dart app (`lib/`, `pubspec.yaml`, `test/`) but not the generated `android/`, `ios/`, etc. From the project root:

   ```bash
   flutter create . --project-name visual_code --platforms=android,ios
   ```

   This adds the platform folders without touching `lib/` or `pubspec.yaml`.

3. **Fetch dependencies and run:**

   ```bash
   flutter pub get
   flutter run            # on a connected device or simulator
   flutter test           # run the unit tests
   ```

## Using the AI assistant

The assistant calls the Anthropic API directly. To enable it:

1. Get an API key at [console.anthropic.com](https://console.anthropic.com).
2. In the app, open **Settings** (gear icon) and paste your key. It's stored only on-device.
3. Tap **Ask AI** in the editor.

> ⚠️ **Security note.** Calling the Anthropic API directly from the client embeds the key on-device — fine for a personal build, but **not** for an app you distribute. For production, proxy AI requests through a backend you control (e.g. a small server that holds the key and forwards to `https://api.anthropic.com/v1/messages`), and have the app talk to your backend instead. The `AiService` is isolated so you can swap its endpoint to your proxy with a one-line change.

## How the pieces work

- **Running code** — `CodeRunner` POSTs to the public Piston instance at `emkc.org`. The public instance is rate-limited; for heavier use, [self-host Piston](https://github.com/engineer-man/piston#self-hosting) and point `_endpoint` at it.
- **AI** — `AiService` hits the [Claude Messages API](https://docs.claude.com) with model `claude-opus-4-8`, sending the editor contents as leading context and the chat history each turn (the API is stateless).

## Ideas for next steps

- Multi-file projects + a file browser
- `stdin` support for interactive programs
- Streaming AI responses (token-by-token) via SSE
- Markdown/code rendering in AI replies (e.g. `flutter_markdown`)
- "Apply suggestion" button to patch the editor from an AI code block
- More editor themes (the reference app sells these as a Pro feature)

## License

For learning/demo purposes. "Visual Code" here is an independent project and is not affiliated with the App Store app of the same name, Microsoft, or Visual Studio Code.
