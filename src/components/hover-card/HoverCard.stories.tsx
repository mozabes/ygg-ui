import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { HoverCard } from './HoverCard';
import { Link } from '../link/Link';

const meta: Meta<typeof HoverCard> = {
  title: 'Components/HoverCard',
  component: HoverCard,
  argTypes: {
    placement: { control: 'select', options: ['top', 'bottom'] },
    openDelay: { control: 'number' },
    closeDelay: { control: 'number' },
  },
};
export default meta;
type Story = StoryObj<typeof HoverCard>;

export const TestDefault: Story = {
  name: 'Test: Default',
  render: (args) => (
    <div style={{ padding: '4rem', display: 'grid', placeItems: 'center' }}>
      <HoverCard {...args} trigger={<Link href="#">@yggdrasil</Link>}>
        <div style={{ display: 'grid', gap: '0.25rem', maxWidth: 220 }}>
          <strong>Yggdrasil</strong>
          <span style={{ color: 'var(--ygg-text-muted)' }}>A world tree, and a component library.</span>
        </div>
      </HoverCard>
    </div>
  ),
};

export const Default: Story = { ...TestDefault, name: undefined, play: undefined };

export const TestRef: StoryObj = {
  name: 'Test: ref reaches the element that takes the props',
  render: () => <HoverCard trigger={<Link href="#">Ada</Link>} ref={(el) => { el?.setAttribute('data-ref', 'yes'); }} data-testid="panel">Hello</HoverCard>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('panel')).toHaveAttribute('data-ref', 'yes');
  },
};
