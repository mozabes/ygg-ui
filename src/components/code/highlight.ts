/**
 * A small, dependency-free syntax highlighter for the three languages docs need most: JSON,
 * TypeScript / JavaScript and shell. It is a tokenizer, not a parser: good enough to colour a
 * snippet, never to analyse one. Unknown languages come back as plain text.
 */

export type TokenType = 'comment' | 'string' | 'number' | 'keyword' | 'property' | 'function' | 'type' | 'variable' | 'punctuation' | 'plain';
export interface Token {
  type: TokenType;
  text: string;
}

export type HighlightLanguage = 'json' | 'ts' | 'sh';

const ALIASES: Record<string, HighlightLanguage> = {
  json: 'json',
  jsonc: 'json',
  ts: 'ts',
  tsx: 'ts',
  typescript: 'ts',
  js: 'ts',
  jsx: 'ts',
  javascript: 'ts',
  mjs: 'ts',
  sh: 'sh',
  bash: 'sh',
  shell: 'sh',
  zsh: 'sh',
  console: 'sh',
};

/** The highlighter for a `language` label (case-insensitive), or undefined when there is none. */
export function languageOf(label: string | undefined): HighlightLanguage | undefined {
  return label ? ALIASES[label.trim().toLowerCase()] : undefined;
}

const TS_KEYWORDS = new Set(
  ('as async await break case catch class const continue debugger default delete do else enum export extends false finally for from function if implements import in instanceof interface let new null of private protected public readonly return satisfies static super switch this throw true try type typeof undefined var void while yield')
    .split(' '),
);
const SH_KEYWORDS = new Set('if then else elif fi for while until do done case esac in function select time export unset local return exit'.split(' '));

type Rule = [TokenType | ((m: RegExpExecArray, rest: string) => TokenType), RegExp];

const JSON_RULES: Rule[] = [
  ['comment', /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
  [(_m, rest) => (/^\s*:/.test(rest) ? 'property' : 'string'), /"(?:[^"\\\n]|\\.)*"/y],
  ['number', /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y],
  ['keyword', /\b(?:true|false|null)\b/y],
  ['punctuation', /[{}[\],:]/y],
];

const TS_RULES: Rule[] = [
  ['comment', /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
  ['string', /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\[\s\S])*`/y],
  ['number', /0x[\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?/y],
  [(m, rest) => (TS_KEYWORDS.has(m[0]) ? 'keyword' : /^\s*\(/.test(rest) ? 'function' : /^[A-Z]/.test(m[0]) ? 'type' : /^\s*:/.test(rest) ? 'property' : 'plain'), /[A-Za-z_$][\w$]*/y],
  ['punctuation', /[{}()[\];,.<>:?=!+\-*/%&|^~@]+/y],
];

const SH_RULES: Rule[] = [
  ['comment', /(?:^|(?<=\s))#[^\n]*/y],
  ['string', /"(?:[^"\\]|\\[\s\S])*"|'[^']*'/y],
  ['variable', /\$(?:\{[^}\n]*\}|[A-Za-z_]\w*|[0-9@*#?$!-])/y],
  ['property', /(?<=\s|^)--?[A-Za-z][\w-]*/y],
  ['number', /\b\d+(?:\.\d+)*\b/y],
  [(m) => (SH_KEYWORDS.has(m[0]) ? 'keyword' : 'plain'), /[A-Za-z_][\w./-]*/y],
  ['punctuation', /[|&;<>(){}[\]=\\]+/y],
];

const RULES: Record<HighlightLanguage, Rule[]> = { json: JSON_RULES, ts: TS_RULES, sh: SH_RULES };

function tokenize(code: string, lang: HighlightLanguage): Token[] {
  const rules = RULES[lang];
  const out: Token[] = [];
  let plain = '';
  const flush = () => {
    if (plain) out.push({ type: 'plain', text: plain });
    plain = '';
  };
  let i = 0;
  // Shell: the first word of a command is the command's name.
  let commandStart = lang === 'sh';
  while (i < code.length) {
    let hit: Token | undefined;
    for (const [kind, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (m && m.index === i && m[0].length > 0) {
        let type = typeof kind === 'function' ? kind(m, code.slice(i + m[0].length)) : kind;
        if (lang === 'sh' && type === 'plain' && commandStart) type = 'function';
        hit = { type, text: m[0] };
        break;
      }
    }
    if (!hit) {
      const ch = code[i]!;
      plain += ch;
      if (lang === 'sh' && ch === '\n') commandStart = true;
      i += 1;
      continue;
    }
    if (hit.type === 'plain') plain += hit.text;
    else {
      flush();
      out.push(hit);
    }
    if (lang === 'sh') {
      if (hit.type === 'function' || hit.type === 'string' || hit.type === 'variable' || hit.type === 'property' || hit.type === 'number' || hit.type === 'plain') commandStart = false;
      if (hit.type === 'punctuation' && /[|&;(]/.test(hit.text)) commandStart = true;
      if (hit.type === 'keyword') commandStart = /^(?:then|else|do|elif)$/.test(hit.text);
      if (hit.type === 'comment') commandStart = false;
    }
    i += hit.text.length;
  }
  flush();
  return out;
}

/** The code as tokens, one array per line (a token never spans lines). */
export function highlight(code: string, lang: HighlightLanguage): Token[][] {
  const lines: Token[][] = [[]];
  for (const tok of tokenize(code, lang)) {
    const parts = tok.text.split('\n');
    parts.forEach((part, k) => {
      if (k > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ type: tok.type, text: part });
    });
  }
  return lines;
}
