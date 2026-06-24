import React, { useMemo } from 'react';
import { Text, TextStyle } from 'react-native';
import { colors, editorMetrics } from '../theme';

type TokenType = 'plain' | 'comment' | 'string' | 'number' | 'keyword';

interface Token {
  type: TokenType;
  value: string;
}

// One regex captures comments, strings, numbers, and identifiers. The gaps
// between matches are emitted as plain text so whitespace/newlines survive.
const TOKEN_RE =
  /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;

function tokenize(code: string, keywords: Set<string>): Token[] {
  const tokens: Token[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;

  while ((match = TOKEN_RE.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', value: code.slice(lastIndex, match.index) });
    }
    const [full, comment, str, num, ident] = match;
    if (comment !== undefined) {
      tokens.push({ type: 'comment', value: full });
    } else if (str !== undefined) {
      tokens.push({ type: 'string', value: full });
    } else if (num !== undefined) {
      tokens.push({ type: 'number', value: full });
    } else {
      tokens.push({ type: keywords.has(ident) ? 'keyword' : 'plain', value: full });
    }
    lastIndex = match.index + full.length;
  }
  if (lastIndex < code.length) {
    tokens.push({ type: 'plain', value: code.slice(lastIndex) });
  }
  return tokens;
}

const TOKEN_COLORS: Record<TokenType, string> = {
  plain: colors.textPrimary,
  comment: colors.synComment,
  string: colors.synString,
  number: colors.synNumber,
  keyword: colors.synKeyword,
};

const baseStyle: TextStyle = {
  fontFamily: editorMetrics.fontFamily,
  fontSize: editorMetrics.fontSize,
  lineHeight: editorMetrics.lineHeight,
  // Match the TextInput's metrics so the two layers align on Android.
  includeFontPadding: false,
};

/**
 * Renders syntax-highlighted code. Sits *behind* the editable TextInput,
 * sharing the exact same font metrics so the two layers align.
 */
export default function SyntaxText({
  code,
  keywords,
}: {
  code: string;
  keywords: string[];
}) {
  const keywordSet = useMemo(() => new Set(keywords), [keywords]);
  const tokens = useMemo(() => tokenize(code, keywordSet), [code, keywordSet]);

  return (
    <Text style={baseStyle}>
      {tokens.map((t, i) => (
        <Text key={i} style={{ color: TOKEN_COLORS[t.type] }}>
          {t.value}
        </Text>
      ))}
      {/* Trailing newline keeps the layer height in sync while typing at EOF. */}
      {'\n'}
    </Text>
  );
}
