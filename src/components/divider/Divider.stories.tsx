import type { Meta, StoryObj } from '@storybook/react-vite';
import { Divider } from './Divider';

const meta: Meta<typeof Divider> = {
  title: 'Components/Divider',
  component: Divider,
  argTypes: {
    vertical: { control: 'boolean' },
    spacing: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Divider>;

export const Default: Story = {
  render: () => (
    <div style={{ color: 'var(--ygg-color-neutral-300, hsl(240 5% 65%))' }}>
      <p>Content above</p>
      <Divider />
      <p>Content below</p>
    </div>
  ),
};

export const Spacings: Story = {
  render: () => (
    <div style={{ color: 'var(--ygg-color-neutral-300, hsl(240 5% 65%))' }}>
      <p>Small spacing</p>
      <Divider spacing="small" />
      <p>Medium spacing</p>
      <Divider spacing="medium" />
      <p>Large spacing</p>
      <Divider spacing="large" />
      <p>End</p>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', height: '2rem', color: 'var(--ygg-color-neutral-300, hsl(240 5% 65%))' }}>
      <span>Left</span>
      <Divider vertical />
      <span>Center</span>
      <Divider vertical />
      <span>Right</span>
    </div>
  ),
};
