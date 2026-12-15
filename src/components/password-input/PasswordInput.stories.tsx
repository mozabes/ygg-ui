import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { PasswordInput } from './PasswordInput';

const meta: Meta<typeof PasswordInput> = {
  title: 'Components/PasswordInput',
  component: PasswordInput,
  argTypes: {
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    disabled: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof PasswordInput>;

function Demo(props: Partial<React.ComponentProps<typeof PasswordInput>>) {
  const [value, setValue] = useState('hunter2');
  return (
    <div style={{ maxWidth: 320 }}>
      <PasswordInput label="Password" value={value} onChange={(e) => setValue(e.target.value)} {...props} />
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };
export const WithHelpText: Story = { render: () => <Demo helpText="At least 12 characters." /> };
export const WithError: Story = { render: () => <Demo error="Too short." /> };
export const Disabled: Story = { render: () => <Demo disabled /> };

export const TestReveal: Story = {
  name: 'Test: Reveal',
  render: () => <Demo />,
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(canvas.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    await userEvent.click(canvas.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  },
};
