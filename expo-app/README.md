# Visual Code (Expo / React Native)

A cross-platform **mobile code editor with an AI assistant**, built with Expo + React Native + TypeScript. Inspired by the "Visual Code" iOS app. Runs on iOS and Android from one codebase.

This is the **Editor + AI assistant** MVP:

- ✍️ **Syntax-highlighting editor** — edit code with colors + a line-number gutter (Python, JavaScript, TypeScript, C++, Go, Rust)
- 🤖 **AI assistant** powered by **Claude Opus 4.8** — explains, refactors, and generates code; your open file is shared as context automatically
- 🔐 **Secure key storage** — your Anthropic API key is kept in the device Keychain/Keystore (`expo-secure-store`)
- 🌙 Dark, editor-first UI

> Code execution / a terminal isn't in this MVP — see "Next steps". The editor is the foundation; the AI assistant is the headline feature.

## How the editor works

React Native has no first-class code editor, so `CodeEditor` uses the standard overlay technique: an **editable but visually transparent `TextInput`** sits on top of a **colored `SyntaxText`** layer. You edit the (invisible) input; the highlighted layer behind shows the colors. Both share the exact font metrics in `theme.ts` so glyphs line up. `SyntaxText` tokenizes with a single regex (comments / strings / numbers / keywords) — lightweight and dependency-free. For heavier needs you can later swap in a WebView + CodeMirror.

## Project structure

```
App.tsx                      Entry point
src/
  theme.ts                   Colors + shared editor metrics
  languages.ts               Supported languages + keywords + starter code
  components/
    SyntaxText.tsx           Regex tokenizer + colored render layer
    CodeEditor.tsx           Transparent-input overlay editor + gutter
  services/
    aiService.ts             Calls the Claude Messages API
    settingsStore.ts         Secure API-key storage
  screens/
    EditorScreen.tsx         Main screen: header, editor, language picker
    AssistantModal.tsx       AI chat sheet
    SettingsModal.tsx        API-key entry
```

## Getting started

This environment has no Node/Expo toolchain, so the project was scaffolded by hand. To run it:

1. **Install Node 18+** and the Expo tooling. From this folder:

   ```bash
   npm install
   npx expo start
   ```

2. **Open it on your phone** — install **Expo Go** (App Store / Play Store) and scan the QR code, or press `i` / `a` for a simulator/emulator.

That's it — Expo handles the native build. (No `android/` or `ios/` folders are needed for Expo Go; run `npx expo prebuild` only if you later need custom native code.)

## Using the AI assistant

1. Get an API key at [console.anthropic.com](https://console.anthropic.com).
2. Tap the **⚙︎** icon → paste your key → **Save**. It's stored securely on-device.
3. Tap **✨ Ask AI** in the editor.

> ⚠️ **Security note.** The app calls the Anthropic API directly, so the key lives on the device. That's fine for a personal build, but **not** for a published app. For production, proxy AI requests through a backend you control and point `ENDPOINT` in `src/services/aiService.ts` at it — that file is isolated so it's a one-line change.

## Next steps

- **Run code / terminal** — add a runner (e.g. the [Piston](https://github.com/engineer-man/piston) API) and an output pane
- **Streaming AI replies** — switch `aiService` to SSE for token-by-token output
- **Rich AI rendering** — render markdown + code blocks (e.g. `react-native-markdown-display`)
- **"Apply suggestion"** — patch the editor directly from an AI code block
- **Multi-file projects** + a file browser, persisted with `expo-file-system`
- **More themes** (the reference app sells these as a Pro feature)

## License

Learning/demo project. "Visual Code" here is independent and not affiliated with the App Store app of the same name, Microsoft, or Visual Studio Code.
