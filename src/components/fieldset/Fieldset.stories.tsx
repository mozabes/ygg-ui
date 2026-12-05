import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fieldset } from './Fieldset';
import { Input } from '../input/Input';

const meta: Meta<typeof Fieldset> = {
  title: 'Components/Fieldset',
  component: Fieldset,
  argTypes: { disabled: { control: 'boolean' } },
};
export default meta;
type Story = StoryObj<typeof Fieldset>;

export const Default: Story = {
  render: (args) => (
    <Fieldset {...args} legend="Shipping address">
      <div style={{ display: 'grid', gap: '0.75rem', maxWidth: 320 }}>
        <Input label="Street" />
        <Input label="City" />
      </div>
    </Fieldset>
  ),
};

export const Disabled: Story = { ...Default, args: { disabled: true } };
