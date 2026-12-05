import { useRef, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { CheckIcon } from '../../internal/icons';
import styles from './Code.module.css';

export type CodeProps = PropsOf<
  'div',
  {
    children: ReactNode;
    /** A block (`<pre>`) rather than inline `<code>`. */
    block?: boolean;
    /** Label shown in the block header. */
    language?: string;
    copyable?: boolean;
    /** Show line numbers (block only). */
    lineNumbers?: boolean;
  }
>;

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export function Code({ children, block = false, language, copyable = false, lineNumbers = false, className, ...rest }: CodeProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  if (!block) return <code className={cx(styles.inline, className)}>{children}</code>;

  const copy = async () => {
    await navigator.clipboard.writeText(preRef.current?.textContent ?? '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const lines = lineNumbers && typeof children === 'string' ? children.replace(/\n$/, '').split('\n') : null;

  return (
    <div {...rest} className={cx(styles.block, className)}>
      {(language || copyable) && (
        <div className={styles.header}>
          <span className={styles.language}>{language}</span>
          {copyable && (
            <button type="button" className={cx(styles.copy, copied && styles.copied)} onClick={copy} aria-label={copied ? 'Copied' : 'Copy code'}>
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      )}
      <pre ref={preRef} className={styles.pre}>
        <code className={styles.code}>
          {lines
            ? lines.map((line, i) => (
                <span key={i} className={styles.line}>
                  {line}
                  {'\n'}
                </span>
              ))
            : children}
        </code>
      </pre>
    </div>
  );
}
