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
