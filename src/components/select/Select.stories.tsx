import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from './Select';

const meta: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {
  args: {
    label: 'Sort by',
    children: (
      <>
        <option value="1">Option 1</option>
        <option value="2">Option 2</option>
        <option value="3">Option 3</option>
      </>
    ),
  },
};

export const WithLabel: Story = {
  args: {
    label: 'Favorite fruit',
    placeholder: 'Select a fruit...',
    children: (
      <>
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
        <option value="cherry">Cherry</option>
      </>
    ),
  },
};

export const WithHelpText: Story = {
  args: {
    label: 'Country',
    helpText: 'Select your country of residence.',
    children: (
      <>
        <option value="us">United States</option>
        <option value="uk">United Kingdom</option>
        <option value="ca">Canada</option>
      </>
    ),
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled',
    disabled: true,
    value: 'locked',
    children: <option value="locked">Locked option</option>,
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Select size="small" label="Small">
        <option>Option A</option>
        <option>Option B</option>
      </Select>
      <Select size="medium" label="Medium">
        <option>Option A</option>
        <option>Option B</option>
      </Select>
      <Select size="large" label="Large">
        <option>Option A</option>
        <option>Option B</option>
      </Select>
    </div>
  ),
};

export const Interactive: Story = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <Select
        label="Interactive"
        helpText={value ? `Selected: ${value}` : 'Nothing selected'}
        placeholder="Pick one..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      >
        <option value="react">React</option>
        <option value="vue">Vue</option>
        <option value="svelte">Svelte</option>
      </Select>
    );
  },
};
