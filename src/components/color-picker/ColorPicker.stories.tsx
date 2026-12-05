import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorPicker } from './ColorPicker';

const meta: Meta<typeof ColorPicker> = {
  title: 'Components/ColorPicker',
  component: ColorPicker,
  argTypes: {
    value: { control: 'text' },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof ColorPicker>;

export const Default: Story = {};

export const WithLabel: Story = {
  args: {
    label: 'Brand color',
    helpText: 'Choose a color for your brand',
  },
};

export const Controlled: Story = {
  render: () => {
    const [color, setColor] = useState('#3b82f6');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <ColorPicker value={color} onChange={setColor} label="Pick a color" />
        <div style={{ fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-color-neutral-200, hsl(240 5% 84%))' }}>
          Selected: <strong>{color}</strong>
        </div>
      </div>
    );
  },
};

export const CustomSwatches: Story = {
  args: {
    label: 'Blues & Purples',
    swatches: [
      '#dbeafe', '#bfdbfe', '#93c5fd', '#60a5fa', '#3b82f6', '#2563eb', '#1d4ed8', '#1e40af',
      '#ede9fe', '#ddd6fe', '#c4b5fd', '#a78bfa', '#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6',
    ],
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled',
    disabled: true,
    value: '#3b82f6',
  },
};
