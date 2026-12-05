import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormField } from './FormField';
import { Input } from '../input/Input';

const meta: Meta<typeof FormField> = {
  title: 'Components/FormField',
  component: FormField,
  argTypes: { required: { control: 'boolean' }, disabled: { control: 'boolean' } },
};
export default meta;
type Story = StoryObj<typeof FormField>;

export const Default: Story = {
  args: { label: 'Email' },
  render: (args) => (
    <div style={{ maxWidth: 320 }}>
      <FormField {...args}>
        <Input />
      </FormField>
    </div>
  ),
};

export const WithHelpText: Story = { ...Default, args: { label: 'Email', helpText: 'We never share it.' } };
export const WithError: Story = { ...Default, args: { label: 'Email', error: 'Enter a valid address.' } };
export const Required: Story = { ...Default, args: { label: 'Email', required: true } };
export const Disabled: Story = { ...Default, args: { label: 'Email', disabled: true } };
