import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Label } from './Label';

const meta: Meta<typeof Label> = {
  title: 'Components/Label',
  component: Label,
  argTypes: { required: { control: 'boolean' }, disabled: { control: 'boolean' } },
};
export default meta;
type Story = StoryObj<typeof Label>;

export const Default: Story = { args: { children: 'Email address' } };
export const Required: Story = { args: { children: 'Email address', required: true } };
export const Disabled: Story = { args: { children: 'Email address', disabled: true } };

export const TestFocusesControl: Story = {
  name: 'Test: Focuses its control',
  render: () => (
    <>
      <Label htmlFor="email" required>Email address</Label>
      <input id="email" />
    </>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText('Email address'));
    expect(canvas.getByRole('textbox', { name: /Email address/ })).toHaveFocus();
  },
};
