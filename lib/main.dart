import 'package:flutter/material.dart';

import 'screens/editor_screen.dart';
import 'theme.dart';

void main() {
  runApp(const VisualCodeApp());
}

class VisualCodeApp extends StatelessWidget {
  const VisualCodeApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Visual Code',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.dark(),
      home: const EditorScreen(),
    );
  }
}
