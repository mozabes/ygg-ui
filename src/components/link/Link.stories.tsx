import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link } from './Link';
import { expect } from 'storybook/test';

const meta: Meta<typeof Link> = {
  title: 'Components/Link',
  component: Link,
  argTypes: {
    variant: { control: 'select', options: ['default', 'subtle', 'quiet'] },
    external: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof Link>;

export const Default: Story = { args: { href: '#', children: 'Read the documentation' } };
export const External: Story = { args: { href: 'https://example.com', external: true, children: 'External link' } };
export const InProse: Story = {
  render: () => (
    <p style={{ maxWidth: 460 }}>
      Tokens are generated from source — see <Link href="#">the theming guide</Link> before editing any CSS by hand.
    </p>
  ),
};

/** `--ygg-link-color: currentColor` sets links in the surrounding text's colour. */
export const TestColorToken: StoryObj = {
  render: () => (
    <p style={{ color: 'var(--ygg-text-muted)', '--ygg-link-color': 'currentColor' } as React.CSSProperties}>
      Read the <Link href="#">guide</Link>.
    </p>
  ),
  play: async ({ canvasElement }) => {
    const a = canvasElement.querySelector('a')!;
    await expect(getComputedStyle(a).color).toBe(getComputedStyle(a.parentElement!).color);
  },
};
