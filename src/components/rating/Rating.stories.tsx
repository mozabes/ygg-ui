import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Rating } from './Rating';

const meta: Meta<typeof Rating> = {
  title: 'Components/Rating',
  component: Rating,
  argTypes: {
    max: { control: 'number' },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    readonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Rating>;

export const Default: Story = {
  args: {},
};

export const WithValue: Story = {
  args: {
    value: 3,
    readonly: true,
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Rating size="small" value={3} readonly />
      <Rating size="medium" value={3} readonly />
      <Rating size="large" value={3} readonly />
    </div>
  ),
};

export const CustomMax: Story = {
  args: {
    max: 10,
    value: 7,
    readonly: true,
  },
};

export const Disabled: Story = {
  args: {
    value: 2,
    disabled: true,
  },
};

export const Interactive: Story = {
  render: () => {
    const [value, setValue] = useState(0);
    return (
      <Rating
        value={value}
        label={value > 0 ? `${value} star${value !== 1 ? 's' : ''}` : 'Rate this'}
        onChange={setValue}
      />
    );
  },
};

export const HalfStars: Story = {
  render: () => {
    const [value, setValue] = useState(0);
    return (
      <Rating
        allowHalf
        value={value}
        label={value > 0 ? `${value}` : 'Rate this — click a star half'}
        onChange={setValue}
      />
    );
  },
};

export const HalfStarValue: Story = {
  args: {
    allowHalf: true,
    value: 3.5,
    readonly: true,
  },
};
