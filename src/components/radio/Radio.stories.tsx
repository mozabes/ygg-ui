import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Radio } from './Radio';

const meta: Meta<typeof Radio> = {
  title: 'Components/Radio',
  component: Radio,
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    defaultChecked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Radio>;

export const Default: Story = {
  args: {
    label: 'Option',
  },
};

export const Checked: Story = {
  args: {
    label: 'Selected',
    defaultChecked: true,
  },
};

export const WithHelpText: Story = {
  args: {
    label: 'Express shipping',
    helpText: '2-3 business days.',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled',
    disabled: true,
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Radio size="small" label="Small" defaultChecked />
      <Radio size="medium" label="Medium" defaultChecked />
      <Radio size="large" label="Large" defaultChecked />
    </div>
  ),
};

export const Group: Story = {
  render: () => {
    const [value, setValue] = useState('a');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <Radio
          name="group"
          value="a"
          label="Option A"
          checked={value === 'a'}
          onChange={() => setValue('a')}
        />
        <Radio
          name="group"
          value="b"
          label="Option B"
          checked={value === 'b'}
          onChange={() => setValue('b')}
        />
        <Radio
          name="group"
          value="c"
          label="Option C"
          checked={value === 'c'}
          onChange={() => setValue('c')}
        />
      </div>
    );
  },
};
