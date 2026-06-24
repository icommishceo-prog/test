import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/language.dart';

/// Result of executing a code snippet remotely.
class RunResult {
  final String stdout;
  final String stderr;
  final int? exitCode;
  final bool ok;
  final String? requestError;

  const RunResult({
    this.stdout = '',
    this.stderr = '',
    this.exitCode,
    this.ok = true,
    this.requestError,
  });

  /// Combined terminal output the way a shell would show it.
  String get combinedOutput {
    if (requestError != null) return 'Error: $requestError';
    final buffer = StringBuffer();
    if (stdout.isNotEmpty) buffer.write(stdout);
    if (stderr.isNotEmpty) {
      if (buffer.isNotEmpty) buffer.writeln();
      buffer.write(stderr);
    }
    if (buffer.isEmpty) buffer.write('(no output)');
    return buffer.toString();
  }
}

/// Runs code via the public Piston API (https://github.com/engineer-man/piston).
///
/// Piston executes 50+ languages in a sandbox, which makes it a practical
/// backend for an MVP — no per-language toolchain needs to ship in the app.
/// For production you'd self-host Piston or run your own sandbox to avoid the
/// public instance's rate limits.
class CodeRunner {
  static const String _endpoint =
      'https://emkc.org/api/v2/piston/execute';

  Future<RunResult> run({
    required Language language,
    required String code,
    String stdin = '',
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse(_endpoint),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'language': language.pistonLanguage,
              'version': language.pistonVersion,
              'files': [
                {'name': 'main.${language.fileExtension}', 'content': code},
              ],
              'stdin': stdin,
            }),
          )
          .timeout(const Duration(seconds: 30));

      if (response.statusCode != 200) {
        return RunResult(
          ok: false,
          requestError: 'Runner returned HTTP ${response.statusCode}',
        );
      }

      final data = jsonDecode(response.body) as Map<String, dynamic>;
      final run = data['run'] as Map<String, dynamic>?;
      if (run == null) {
        return const RunResult(ok: false, requestError: 'Unexpected response');
      }

      return RunResult(
        stdout: (run['stdout'] as String?) ?? '',
        stderr: (run['stderr'] as String?) ?? '',
        exitCode: run['code'] as int?,
        ok: true,
      );
    } catch (e) {
      return RunResult(ok: false, requestError: e.toString());
    }
  }
}
