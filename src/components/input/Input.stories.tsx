import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number', 'search', 'url', 'tel', 'date'],
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    required: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    placeholder: 'Enter text...',
  },
};

export const WithLabel: Story = {
  args: {
    label: 'Name',
    placeholder: 'Enter your name',
  },
};

export const WithHelpText: Story = {
  args: {
    label: 'Email',
    placeholder: 'you@example.com',
    helpText: 'We will never share your email.',
  },
};

export const WithPrefixSuffix: Story = {
  args: {
    label: 'Amount',
    placeholder: '0.00',
    prefix: <span>$</span>,
    suffix: <span>USD</span>,
  },
};

export const Clearable: Story = {
  render: () => {
    const [value, setValue] = useState('Clear me!');
    return (
      <Input
        label="Clearable"
        value={value}
        clearable
        onChange={(e) => setValue(e.target.value)}
      />
    );
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled',
    value: 'Cannot edit',
    disabled: true,
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Input size="small" placeholder="Small" />
      <Input size="medium" placeholder="Medium" />
      <Input size="large" placeholder="Large" />
    </div>
  ),
};

export const Password: Story = {
  args: {
    type: 'password',
    label: 'Password',
    placeholder: 'Enter password',
  },
};

export const Interactive: Story = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <Input
        label="Interactive"
        helpText={`Characters: ${value.length}`}
        value={value}
        placeholder="Type something..."
        clearable
        onChange={(e) => setValue(e.target.value)}
      />
    );
  },
};
