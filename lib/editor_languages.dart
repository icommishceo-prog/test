import 'package:highlight/highlight_core.dart' show Mode;
import 'package:highlight/languages/python.dart';
import 'package:highlight/languages/javascript.dart';
import 'package:highlight/languages/typescript.dart';
import 'package:highlight/languages/cpp.dart';
import 'package:highlight/languages/c.dart';
import 'package:highlight/languages/java.dart';
import 'package:highlight/languages/go.dart';
import 'package:highlight/languages/rust.dart';
import 'package:highlight/languages/ruby.dart';

/// Maps a [Language.highlightId] to the `highlight` grammar used by the editor.
const Map<String, Mode> highlightModes = {
  'python': python,
  'javascript': javascript,
  'typescript': typescript,
  'cpp': cpp,
  'c': c,
  'java': java,
  'go': go,
  'rust': rust,
  'ruby': ruby,
};
