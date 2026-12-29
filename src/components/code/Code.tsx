import { useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { CheckIcon } from '../../internal/icons';
import { useScrolls } from '../../internal/useScrolls';
import { highlight, languageOf, type TokenType } from './highlight';
import touch from '../../internal/touch.module.css';
import styles from './Code.module.css';

export type CodeProps = PropsOf<
  'div',
  {
    /** The code. Pass a string to get highlighting. */
    children: ReactNode;
    /** A block (`<pre>`) rather than inline `<code>`. */
    block?: boolean;
    /**
     * Label shown in the block header. When `children` is a string and the label is one of
     * json, ts / tsx / js / jsx, sh / bash / shell, the code is syntax highlighted.
     */
    language?: string;
    /** Turn highlighting off for a language that has it. */
    plain?: boolean;
    /** Show a copy button (block only). */
    copyable?: boolean;
    /** Show line numbers (block only). */
    lineNumbers?: boolean;
    /** Scroll inside the block past this height, e.g. `20rem` (block only). */
    maxHeight?: string;
    /** Wrap long lines instead of scrolling sideways (block only). */
    wrap?: boolean;
  }
>;

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

/** Inline code, or a code block with highlighting, line numbers and a copy button. */
export function Code({ children, block = false, language, plain = false, copyable = false, lineNumbers = false, maxHeight, wrap = false, className, ...rest }: CodeProps) {
  const [preRef, scrolls] = useScrolls<HTMLPreElement>();
  const [copied, setCopied] = useState(false);

  if (!block) return <code data-slot="code" className={cx(styles.inline, className)}>{children}</code>;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(preRef.current?.textContent ?? '');
    } catch {
      return; // Refused: no tick, the text can still be selected.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const source = typeof children === 'string' ? children.replace(/\n$/, '') : null;
  const lang = plain || source === null ? undefined : languageOf(language);
  const tokenLines = source !== null && lang ? highlight(source, lang) : null;
  const lines = lineNumbers && source !== null ? source.split('\n') : null;
  const renderTokens = (line: { type: TokenType; text: string }[]) =>
    line.map((t, k) => (t.type === 'plain' ? t.text : <span key={k} className={styles[t.type]}>{t.text}</span>));

  return (
    <div data-slot="code" {...rest} className={cx(styles.block, className)}>
      {(language || copyable) && (
        <div className={styles.header}>
          <span className={styles.language}>{language}</span>
          {copyable && (
            <button type="button" className={cx(styles.copy, touch.target, copied && styles.copied)} onClick={copy} aria-label={copied ? 'Copied' : 'Copy code'}>
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      )}
      {/* A scrolling region has to be reachable from the keyboard. */}
      <pre ref={preRef} className={cx(styles.pre, wrap && styles.wrap)} style={maxHeight ? { maxHeight, overflow: 'auto' } : undefined} tabIndex={scrolls ? 0 : undefined}>
        <code className={styles.code}>
          {lines
            ? lines.map((line, i) => (
                <span key={i} className={styles.line}>
                  {tokenLines ? renderTokens(tokenLines[i] ?? []) : line}
                  {'\n'}
                </span>
              ))
            : tokenLines
              ? tokenLines.map((line, i) => (
                  <span key={i}>
                    {renderTokens(line)}
                    {i < tokenLines.length - 1 ? '\n' : ''}
                  </span>
                ))
              : children}
        </code>
      </pre>
    </div>
  );
}
