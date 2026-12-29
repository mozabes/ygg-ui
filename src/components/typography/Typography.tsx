import type { CSSProperties, ElementType, ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { hueClass, type Hue } from '../../internal/hue';
import type { PropsOf } from '../../internal/props';
import styles from './Typography.module.css';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** `5xLarge` and `6xLarge` are fluid display sizes (page headlines, scoreboard figures); they scale with the screen. */
export type TextSize = '2xSmall' | 'xSmall' | 'small' | 'medium' | 'large' | 'xLarge' | '2xLarge' | '3xLarge' | '4xLarge' | '5xLarge' | '6xLarge';
/** `inherit` takes the surrounding colour, for text inside a link or button. */
export type TextTone = 'default' | 'strong' | 'muted' | 'faint' | 'accent' | 'success' | 'warning' | 'danger' | 'inherit';
export type TextWeight = 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'heavy' | 'black';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export type HeadingProps = PropsOf<
  'h2',
  {
    /** Semantic level (h1–h6). */
    level?: HeadingLevel;
    /** Visual size, if it should differ from the level's default. */
    size?: TextSize;
    /** Text colour. */
    tone?: TextTone;
    /** Large, tight display style for heroes. */
    display?: boolean;
    /** Truncate with an ellipsis after this many lines (`1` = one line). */
    lines?: number;
    /** Digits of equal width, so figures line up in a column and don't jitter as they change. */
    numeric?: boolean;
    /** Text alignment. */
    align?: 'start' | 'center' | 'end';
  }
>;

const LEVEL_SIZE: Record<HeadingLevel, TextSize> = { 1: '3xLarge', 2: '2xLarge', 3: 'xLarge', 4: 'large', 5: 'medium', 6: 'small' };

/** Heading, h1 to h6, with size and tone independent of the level. */
export function Heading({ level = 2, size, tone = 'strong', display = false, lines, numeric = false, align, className, style, ...rest }: HeadingProps) {
  const Tag = `h${level}` as ElementType;
  return (
    <Tag
      data-slot="heading"
      {...rest}
      className={cx(
        styles.heading,
        styles[`size${cap(size ?? (display ? '4xLarge' : LEVEL_SIZE[level]))}`],
        styles[tone],
        display && styles.display,
        numeric && styles.numeric,
        lines === 1 && styles.truncate,
        lines !== undefined && lines > 1 && styles.clamp,
        align && styles[`align${cap(align)}`],
        className,
      )}
      style={lines && lines > 1 ? ({ WebkitLineClamp: lines, ...style } as CSSProperties) : style}
    />
  );
}

export type TextProps = PropsOf<
  'p',
  {
    /** Element to render, e.g. `span` inside a sentence. */
    as?: ElementType;
    /** `inherit` takes the surrounding font entirely, for a coloured word inside a heading. It keeps the surrounding colour too, unless `tone` is set. */
    size?: TextSize | 'inherit';
    /** Colour from the spectrum, for naming a category. For status use `tone`. */
    hue?: Hue;
    /** Text colour. */
    tone?: TextTone;
    /** How bold. */
    weight?: TextWeight;
    /** The monospace font. */
    mono?: boolean;
    /** Set in the display face (`--ygg-font-display`), like headings: for big figures that aren't headings. */
    display?: boolean;
    /**
     * Truncate with an ellipsis after this many lines (`1` = one line). The text must be able to
     * shrink: inside a flex/grid parent (Row, Stack) that already holds.
     */
    lines?: number;
    /** Digits of equal width, so figures line up in a column and don't jitter as they change. */
    numeric?: boolean;
    /** Text alignment. */
    align?: 'start' | 'center' | 'end';
  }
>;

/** Body text with size, tone, weight, alignment and truncation (`lines`). */
export function Text({ as: Tag = 'p', size = 'medium', hue, tone, weight, mono = false, display = false, lines, numeric = false, align, className, style, ...rest }: TextProps) {
  return (
    <Tag
      data-slot="text"
      {...rest}
      className={cx(
        styles.text,
        styles[`size${cap(size)}`],
        styles[tone ?? (size === 'inherit' && !hue ? 'inherit' : 'default')],
        hue && styles.hued,
        hueClass(hue),
        weight && styles[`weight${cap(weight)}`],
        mono && styles.mono,
        display && styles.textDisplay,
        numeric && styles.numeric,
        lines === 1 && styles.truncate,
        lines !== undefined && lines > 1 && styles.clamp,
        align && styles[`align${cap(align)}`],
        className,
      )}
      style={lines && lines > 1 ? ({ WebkitLineClamp: lines, ...style } as CSSProperties) : style}
    />
  );
}

/** A keyboard key or shortcut: `<Kbd>⌘</Kbd><Kbd>K</Kbd>`. */
export function Kbd({ className, ...rest }: PropsOf<'kbd'>) {
  return <kbd data-slot="kbd" {...rest} className={cx(styles.kbd, className)} />;
}

export type BlockquoteProps = PropsOf<'blockquote', {
  /** Address of the source, for machines. Not shown. */
  cite?: string;
  /** Who said it, shown under the quote. */
  attribution?: ReactNode;
}>;

/** A quotation, with an optional attribution line. */
export function Blockquote({ attribution, children, className, ...rest }: BlockquoteProps) {
  return (
    <figure data-slot="blockquote" className={cx(styles.figure, className)}>
      <blockquote {...rest} className={styles.blockquote}>
        {children}
      </blockquote>
      {attribution && <figcaption className={styles.attribution}>— {attribution}</figcaption>}
    </figure>
  );
}

/**
 * Typographic styles for raw HTML (rendered Markdown, CMS content): headings, paragraphs,
 * lists, links, code, quotes, tables, images and rules, with a readable measure.
 */
export function Prose({ className, ...rest }: PropsOf<'div'>) {
  return <div data-slot="prose" {...rest} className={cx(styles.prose, className)} />;
}

export type HighlightProps = Omit<PropsOf<'span'>, 'children'> & {
  /** The text to search in. */
  children: string;
  /** Text to highlight. Case-insensitive; several terms allowed. */
  query: string | string[];
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Marks every occurrence of `query` within `children`. */
export function Highlight({ children, query, className, ...rest }: HighlightProps) {
  const terms = (Array.isArray(query) ? query : [query]).map((q) => q.trim()).filter(Boolean);
  if (!terms.length) return <span data-slot="highlight" {...rest} className={className}>{children}</span>;
  const re = new RegExp(`(${terms.map(escape).join('|')})`, 'gi');
  return (
    <span data-slot="highlight" {...rest} className={className}>
      {children.split(re).map((part, i) =>
        i % 2 ? (
          <mark key={i} className={styles.mark}>
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </span>
  );
}
