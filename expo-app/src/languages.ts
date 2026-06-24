/** A language the editor supports, with keywords for highlighting. */
export interface Language {
  name: string;
  keywords: string[];
  starterCode: string;
}

const C_FAMILY = [
  'int', 'long', 'char', 'float', 'double', 'void', 'bool', 'return', 'if',
  'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue',
  'struct', 'class', 'public', 'private', 'protected', 'static', 'const',
  'new', 'delete', 'true', 'false', 'null', 'nullptr', 'include', 'using',
  'namespace', 'template', 'typename', 'auto',
];

export const LANGUAGES: Language[] = [
  {
    name: 'Python',
    keywords: [
      'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'in',
      'not', 'and', 'or', 'import', 'from', 'as', 'with', 'try', 'except',
      'finally', 'raise', 'lambda', 'None', 'True', 'False', 'self', 'yield',
      'async', 'await', 'pass', 'break', 'continue', 'global', 'print',
    ],
    starterCode: 'def greet(name):\n    return f"Hello, {name}!"\n\n\nprint(greet("Visual Code"))\n',
  },
  {
    name: 'JavaScript',
    keywords: [
      'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for',
      'while', 'do', 'switch', 'case', 'break', 'continue', 'class', 'extends',
      'new', 'this', 'super', 'import', 'export', 'from', 'default', 'async',
      'await', 'try', 'catch', 'finally', 'throw', 'typeof', 'true', 'false',
      'null', 'undefined', 'console',
    ],
    starterCode: 'function greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("Visual Code"));\n',
  },
  {
    name: 'TypeScript',
    keywords: [
      'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for',
      'while', 'class', 'interface', 'type', 'enum', 'extends', 'implements',
      'new', 'this', 'import', 'export', 'from', 'default', 'async', 'await',
      'public', 'private', 'readonly', 'string', 'number', 'boolean', 'void',
      'true', 'false', 'null', 'undefined', 'console',
    ],
    starterCode:
      'function greet(name: string): string {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("Visual Code"));\n',
  },
  {
    name: 'C++',
    keywords: C_FAMILY,
    starterCode:
      '#include <iostream>\n\nint main() {\n  std::cout << "Hello, Visual Code!" << std::endl;\n  return 0;\n}\n',
  },
  {
    name: 'Go',
    keywords: [
      'package', 'import', 'func', 'return', 'if', 'else', 'for', 'range',
      'switch', 'case', 'break', 'continue', 'var', 'const', 'type', 'struct',
      'interface', 'map', 'chan', 'go', 'defer', 'true', 'false', 'nil', 'string', 'int',
    ],
    starterCode:
      'package main\n\nimport "fmt"\n\nfunc main() {\n  fmt.Println("Hello, Visual Code!")\n}\n',
  },
  {
    name: 'Rust',
    keywords: [
      'fn', 'let', 'mut', 'const', 'return', 'if', 'else', 'for', 'while',
      'loop', 'match', 'struct', 'enum', 'impl', 'trait', 'pub', 'use', 'mod',
      'self', 'true', 'false', 'None', 'Some', 'String', 'i32', 'u32', 'println',
    ],
    starterCode: 'fn main() {\n    println!("Hello, Visual Code!");\n}\n',
  },
];

export const DEFAULT_LANGUAGE = LANGUAGES[0];
