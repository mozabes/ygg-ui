import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Combobox } from './Combobox';

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'dragon-fruit', label: 'Dragon Fruit' },
  { value: 'elderberry', label: 'Elderberry' },
  { value: 'fig', label: 'Fig' },
  { value: 'grape', label: 'Grape' },
];

const meta: Meta<typeof Combobox> = {
  title: 'Components/Combobox',
  component: Combobox,
  argTypes: {
    disabled: { control: 'boolean' },
    clearable: { control: 'boolean' },
  },
  decorators: [
    (Story) => (
      <div style={{ padding: '2rem', maxWidth: '320px' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Combobox>;

export const Default: Story = {
  args: {
    options: fruits,
    placeholder: 'Select a fruit...',
  },
};

export const WithLabel: Story = {
  args: {
    options: fruits,
    label: 'Favourite Fruit',
    helpText: 'Pick the fruit you enjoy most.',
    placeholder: 'Select a fruit...',
  },
};

export const Clearable: Story = {
  args: {
    options: fruits,
    label: 'Fruit',
    placeholder: 'Select a fruit...',
    clearable: true,
    value: 'banana',
  },
};

export const Disabled: Story = {
  args: {
    options: fruits,
    label: 'Fruit',
    placeholder: 'Select a fruit...',
    disabled: true,
  },
};

export const TestInteractive: Story = {
  name: 'Test: Interactive',
  render: () => {
    const [selected, setSelected] = useState('');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Combobox
          options={fruits}
          label="Favourite Fruit"
          placeholder="Select a fruit..."
          clearable
          value={selected}
          onChange={(v) => setSelected(v)}
        />
        <div
          style={{
            fontSize: '0.875rem',
            color: 'var(--ygg-color-neutral-300, hsl(240 5% 65%))',
          }}
        >
          {selected
            ? `Selected: ${fruits.find((f) => f.value === selected)?.label ?? selected}`
            : 'Nothing selected'}
        </div>
      </div>
    );
  },
};

export const Interactive: Story = { ...TestInteractive, name: undefined, play: undefined };
