import type { Meta, StoryObj } from '@storybook/react-vite';
import { Toggle } from './Toggle';

const meta: Meta<typeof Toggle> = {
  title: 'Components/Toggle',
  component: Toggle,
  argTypes: {
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    pressed: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof Toggle>;

export const Default: Story = { args: { children: 'Bold' } };
export const Pressed: Story = { args: { children: 'Bold', defaultPressed: true } };
export const Disabled: Story = { args: { children: 'Bold', disabled: true } };
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      {(['small', 'medium', 'large'] as const).map((size) => (
        <Toggle key={size} size={size}>
          {size}
        </Toggle>
      ))}
    </div>
  ),
};
