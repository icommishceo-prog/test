/**
 * Runs code remotely via the public Piston API (https://github.com/engineer-man/piston).
 * No local toolchain needed — great for a mobile editor. Swap BASE_URL for a
 * self-hosted Piston instance if you need higher rate limits or privacy.
 */
const BASE_URL = 'https://emkc.org/api/v2/piston';

/** Maps our editor languages to Piston's language id + a source file name. */
const PISTON_MAP: Record<string, { language: string; file: string }> = {
  Python: { language: 'python', file: 'main.py' },
  JavaScript: { language: 'javascript', file: 'main.js' },
  TypeScript: { language: 'typescript', file: 'main.ts' },
  'C++': { language: 'c++', file: 'main.cpp' },
  Go: { language: 'go', file: 'main.go' },
  Rust: { language: 'rust', file: 'main.rs' },
};

export function isRunnable(language: string): boolean {
  return language in PISTON_MAP;
}

export interface RunResult {
  stdout: string;
  stderr: string;
  /** Process exit code, or null if it never ran (e.g. compile failure). */
  code: number | null;
  /** True when a compile step failed before execution. */
  compileError: boolean;
}

export class RunError extends Error {}

export async function runCode(
  language: string,
  source: string,
  stdin = '',
): Promise<RunResult> {
  const target = PISTON_MAP[language];
  if (!target) {
    throw new RunError(`${language} can't be run yet.`);
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: target.language,
        version: '*', // latest available runtime
        files: [{ name: target.file, content: source }],
        stdin,
      }),
    });
  } catch (e) {
    throw new RunError(`Network error: ${String(e)}`);
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new RunError('Rate limited by the runner. Wait a moment and retry.');
    }
    throw new RunError(`Runner error (${response.status}).`);
  }

  const data = await response.json();
  const compile = data.compile;
  const run = data.run ?? {};

  // A non-zero compile step means it never reached execution.
  if (compile && compile.code !== 0 && (compile.stderr ?? '').length > 0) {
    return {
      stdout: '',
      stderr: compile.stderr,
      code: compile.code ?? null,
      compileError: true,
    };
  }

  return {
    stdout: run.stdout ?? '',
    stderr: run.stderr ?? '',
    code: typeof run.code === 'number' ? run.code : null,
    compileError: false,
  };
}
