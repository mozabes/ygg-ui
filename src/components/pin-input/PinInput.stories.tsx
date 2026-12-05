import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PinInput } from './PinInput';

const meta: Meta<typeof PinInput> = {
  title: 'Components/PinInput',
  component: PinInput,
  argTypes: {
    length: { control: 'number' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof PinInput>;

function Demo(props: Partial<React.ComponentProps<typeof PinInput>>) {
  const [value, setValue] = useState('');
  return <PinInput value={value} onChange={setValue} {...props} />;
}

export const Default: Story = { render: () => <Demo /> };
export const FourDigit: Story = { render: () => <Demo length={4} /> };
export const Error: Story = { render: () => <Demo error /> };
export const Disabled: Story = { render: () => <Demo disabled /> };
