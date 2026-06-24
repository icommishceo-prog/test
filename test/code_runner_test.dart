import 'package:flutter_test/flutter_test.dart';
import 'package:visual_code/models/language.dart';
import 'package:visual_code/services/code_runner.dart';

void main() {
  group('Language', () {
    test('byName falls back to the first language for unknown input', () {
      expect(Language.byName('Nonexistent'), Language.all.first);
    });

    test('every language has runnable starter code and a Piston mapping', () {
      for (final lang in Language.all) {
        expect(lang.starterCode.trim(), isNotEmpty, reason: lang.name);
        expect(lang.pistonLanguage, isNotEmpty, reason: lang.name);
        expect(lang.pistonVersion, isNotEmpty, reason: lang.name);
      }
    });
  });

  group('RunResult', () {
    test('combinedOutput shows a placeholder when there is no output', () {
      const result = RunResult(stdout: '', stderr: '');
      expect(result.combinedOutput, '(no output)');
    });

    test('combinedOutput surfaces request errors', () {
      const result = RunResult(ok: false, requestError: 'boom');
      expect(result.combinedOutput, 'Error: boom');
    });

    test('combinedOutput merges stdout and stderr', () {
      const result = RunResult(stdout: 'hello', stderr: 'warning');
      expect(result.combinedOutput, 'hello\nwarning');
    });
  });
}
