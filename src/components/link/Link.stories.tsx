import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link } from './Link';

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
