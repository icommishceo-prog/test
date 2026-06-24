/// A programming language the app can edit and run.
///
/// [pistonLanguage] / [pistonVersion] map to the public Piston execution API
/// (https://github.com/engineer-man/piston). [highlightId] maps to the
/// `highlight` package grammar used for syntax coloring.
class Language {
  final String name;
  final String highlightId;
  final String pistonLanguage;
  final String pistonVersion;
  final String fileExtension;
  final String starterCode;

  const Language({
    required this.name,
    required this.highlightId,
    required this.pistonLanguage,
    required this.pistonVersion,
    required this.fileExtension,
    required this.starterCode,
  });

  static const List<Language> all = [
    Language(
      name: 'Python',
      highlightId: 'python',
      pistonLanguage: 'python',
      pistonVersion: '3.10.0',
      fileExtension: 'py',
      starterCode: 'print("Hello from Visual Code!")\n',
    ),
    Language(
      name: 'JavaScript',
      highlightId: 'javascript',
      pistonLanguage: 'javascript',
      pistonVersion: '18.15.0',
      fileExtension: 'js',
      starterCode: 'console.log("Hello from Visual Code!");\n',
    ),
    Language(
      name: 'TypeScript',
      highlightId: 'typescript',
      pistonLanguage: 'typescript',
      pistonVersion: '5.0.3',
      fileExtension: 'ts',
      starterCode: 'const msg: string = "Hello from Visual Code!";\nconsole.log(msg);\n',
    ),
    Language(
      name: 'C++',
      highlightId: 'cpp',
      pistonLanguage: 'c++',
      pistonVersion: '10.2.0',
      fileExtension: 'cpp',
      starterCode:
          '#include <iostream>\n\nint main() {\n  std::cout << "Hello from Visual Code!" << std::endl;\n  return 0;\n}\n',
    ),
    Language(
      name: 'C',
      highlightId: 'c',
      pistonLanguage: 'c',
      pistonVersion: '10.2.0',
      fileExtension: 'c',
      starterCode:
          '#include <stdio.h>\n\nint main() {\n  printf("Hello from Visual Code!\\n");\n  return 0;\n}\n',
    ),
    Language(
      name: 'Java',
      highlightId: 'java',
      pistonLanguage: 'java',
      pistonVersion: '15.0.2',
      fileExtension: 'java',
      starterCode:
          'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from Visual Code!");\n  }\n}\n',
    ),
    Language(
      name: 'Go',
      highlightId: 'go',
      pistonLanguage: 'go',
      pistonVersion: '1.16.2',
      fileExtension: 'go',
      starterCode:
          'package main\n\nimport "fmt"\n\nfunc main() {\n  fmt.Println("Hello from Visual Code!")\n}\n',
    ),
    Language(
      name: 'Rust',
      highlightId: 'rust',
      pistonLanguage: 'rust',
      pistonVersion: '1.68.2',
      fileExtension: 'rs',
      starterCode: 'fn main() {\n  println!("Hello from Visual Code!");\n}\n',
    ),
    Language(
      name: 'Ruby',
      highlightId: 'ruby',
      pistonLanguage: 'ruby',
      pistonVersion: '3.0.1',
      fileExtension: 'rb',
      starterCode: 'puts "Hello from Visual Code!"\n',
    ),
  ];

  static Language byName(String name) =>
      all.firstWhere((l) => l.name == name, orElse: () => all.first);
}
