import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Blockquote, Heading, Highlight, Kbd, Prose, Text } from './Typography';

const meta: Meta = { title: 'Components/Typography' };
export default meta;
type Story = StoryObj;

export const Headings: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <Heading level={1} display>
        Display heading
      </Heading>
      {([1, 2, 3, 4, 5, 6] as const).map((l) => (
        <Heading key={l} level={l}>
          Heading level {l}
        </Heading>
      ))}
    </div>
  ),
};

export const TextStyles: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.5rem', maxWidth: '32rem' }}>
      <Text size="large">Large body text for introductions.</Text>
      <Text>Default body text.</Text>
      <Text tone="muted">Muted supporting text.</Text>
      <Text size="small" tone="faint">
        Small faint caption.
      </Text>
      <Text mono size="small">
        monospace text
      </Text>
      <Text lines={2}>
        This paragraph is clamped to two lines. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
        incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.
      </Text>
      <Text>
        Press <Kbd>⌘</Kbd>
        <Kbd>K</Kbd> to open the palette.
      </Text>
      <Text>
        <Highlight query="ygg">Search results highlight ygg wherever ygg appears.</Highlight>
      </Text>
    </div>
  ),
};

export const Quote: Story = {
  render: () => (
    <Blockquote attribution="Antoine de Saint-Exupéry">
      Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.
    </Blockquote>
  ),
};

export const LongForm: Story = {
  render: () => (
    <Prose>
      <h2>Prose styles</h2>
      <p>
        Wrap rendered Markdown in <code>Prose</code> and it reads well: <a href="#">links</a>, <strong>bold</strong>, lists and code.
      </p>
      <ul>
        <li>Readable measure</li>
        <li>Consistent rhythm</li>
      </ul>
      <pre>{'const tree = grow(seed);'}</pre>
      <blockquote>Quotes get a quiet rule.</blockquote>
    </Prose>
  ),
};

/**
 * `lines={1}` truncates with an ellipsis, `lines={n}` clamps. Both include `min-width: 0`, so
 * they shrink inside a flex row instead of pushing the row wider than its container.
 */
export const Truncation: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem', width: 280 }}>
      {/* minWidth: 0 — a flex row is itself a grid item, and it must be able to shrink too. */}
      <div data-testid="row" style={{ minWidth: 0, display: 'flex', gap: '0.5rem', alignItems: 'center', border: '1px dashed var(--ygg-surface-border-soft-color)' }}>
        <Heading level={3} lines={1}>
          A very long team name that will never fit on one line
        </Heading>
        <button type="button">Edit</button>
      </div>
      <Text lines={2}>
        Two lines of this paragraph are shown and the rest is clamped with an ellipsis, however long the text keeps going on and on, so cards stay the same height.
      </Text>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByTestId('row');
    const heading = within(row).getByRole('heading');
    await expect(heading.scrollWidth).toBeGreaterThan(heading.clientWidth);
    await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
  },
};

/** Heading tokens for a display face with one weight, set in capitals; `Text display` for big figures. */
export const DisplayFace: Story = {
  render: () => (
    <div
      style={
        {
          '--ygg-heading-font-weight': '400',
          '--ygg-heading-text-transform': 'uppercase',
          '--ygg-heading-letter-spacing': '0.01em',
        } as React.CSSProperties
      }
    >
      <Heading level={2}>Around the league</Heading>
      <Text size="4xLarge" display>
        112
      </Text>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const h = within(canvasElement).getByRole('heading');
    await expect(getComputedStyle(h).textTransform).toBe('uppercase');
    await expect(getComputedStyle(h).fontWeight).toBe('400');
    const n = within(canvasElement).getByText('112');
    await expect(getComputedStyle(n).fontFamily).toBe(getComputedStyle(h).fontFamily);
  },
};

/** Fluid display sizes for headlines and scoreboard figures: they grow with the screen. */
export const DisplaySizes: Story = {
  render: () => (
    <div>
      <Heading level={1} size="5xLarge" display>
        Tonight
      </Heading>
      <Text size="6xLarge" display mono>
        4–1
      </Text>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const h = parseFloat(getComputedStyle(c.getByRole('heading')).fontSize);
    const score = parseFloat(getComputedStyle(c.getByText('4–1')).fontSize);
    await expect(score).toBeGreaterThan(h * 0.99);
    await expect(h).toBeGreaterThan(40);
  },
};

/** `tone="inherit"` keeps the colour of what it sits in, such as a link. */
export const InheritTone: Story = {
  render: () => (
    <a href="#x" style={{ color: 'var(--ygg-text-accent)' }}>
      <Text as="span" weight="semibold" tone="inherit">
        Inside a link
      </Text>
    </a>
  ),
  play: async ({ canvasElement }) => {
    const link = canvasElement.querySelector('a')!;
    await expect(getComputedStyle(within(canvasElement).getByText('Inside a link')).color).toBe(getComputedStyle(link).color);
  },
};

/** `size="inherit"` with a `tone`: a coloured word inside bigger text keeps its tone. */
export const InheritSizeWithTone: Story = {
  render: () => (
    <Text size="2xLarge" display>
      YGG <Text as="span" size="inherit" tone="accent">NBA</Text>
    </Text>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const word = c.getByText('NBA');
    await expect(getComputedStyle(word).color).not.toBe(getComputedStyle(word.parentElement!).color);
  },
};
