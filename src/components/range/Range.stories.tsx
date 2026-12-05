import React, { useState } from 'react';
import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Range } from './Range';

const meta: Meta<typeof Range> = {
  title: 'Components/Range',
  component: Range,
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    tooltip: {
      control: 'select',
      options: ['top', 'bottom', 'none'],
    },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Range>;

export const Default: Story = {
  args: {
    value: 50,
    label: 'Volume',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', { name: 'Volume' });
    expect(slider).toBeInTheDocument();
    expect(slider).toHaveValue('50');
    expect(slider).not.toBeDisabled();
  },
};

export const WithHelpText: Story = {
  args: {
    value: 75,
    label: 'Brightness',
    helpText: 'Adjust the display brightness.',
  },
};

export const TooltipBottom: Story = {
  args: {
    value: 30,
    label: 'Opacity',
    tooltip: 'bottom',
  },
};

export const NoTooltip: Story = {
  args: {
    value: 60,
    label: 'Speed',
    tooltip: 'none',
  },
};

export const Disabled: Story = {
  args: {
    value: 40,
    label: 'Locked',
    disabled: true,
  },
  parameters: {
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
};

export const CustomRange: Story = {
  args: {
    value: 5,
    label: 'Rating (1–10)',
    min: 1,
    max: 10,
    step: 1,
  },
};

export const Interactive: Story = {
  render: () => {
    const [value, setValue] = useState(50);
    return (
      <div style={{ maxWidth: 400 }}>
        <Range
          label={`Value: ${value}`}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
        />
      </div>
    );
  },
};
