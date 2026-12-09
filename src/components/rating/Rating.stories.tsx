import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Rating } from './Rating';
import { expect, userEvent, within } from 'storybook/test';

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

/** One slider for assistive tech, stepped by the keyboard; read-only is a named image with no tab stop. */
export const TestSemantics: Story = {
  name: 'Test: Semantics',
  render: () => (
    <div>
      <Rating defaultValue={3} allowHalf />
      <Rating value={4.5} allowHalf readonly />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', { name: 'Rating' });
    await expect(slider).toHaveAttribute('aria-valuetext', '3 of 5 stars');
    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(slider).toHaveAttribute('aria-valuetext', '3.5 of 5 stars');
    await userEvent.keyboard('{End}');
    await expect(slider).toHaveAttribute('aria-valuenow', '5');
    const shown = canvas.getByRole('img', { name: 'Rating: 4.5 of 5 stars' });
    await expect(shown).not.toHaveAttribute('tabindex');
    await expect(canvas.queryAllByRole('button')).toHaveLength(0);
  },
};
