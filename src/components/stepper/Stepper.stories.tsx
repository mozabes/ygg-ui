import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stepper } from './Stepper';

const meta: Meta<typeof Stepper> = {
  title: 'Components/Stepper',
  component: Stepper,
};

export default meta;
type Story = StoryObj<typeof Stepper>;

export const Default: Story = {
  args: {
    steps: [
      { label: 'Account' },
      { label: 'Profile' },
      { label: 'Review' },
    ],
    current: 0,
  },
};

export const InProgress: Story = {
  args: {
    steps: [
      { label: 'Cart' },
      { label: 'Shipping' },
      { label: 'Payment' },
      { label: 'Confirm' },
    ],
    current: 2,
  },
};

export const Complete: Story = {
  args: {
    steps: [
      { label: 'Account' },
      { label: 'Profile' },
      { label: 'Review' },
    ],
    current: 3,
  },
};

export const WithDescriptions: Story = {
  args: {
    steps: [
      { label: 'Account', description: 'Create your account' },
      { label: 'Profile', description: 'Set up your profile' },
      { label: 'Review', description: 'Review and submit' },
    ],
    current: 1,
  },
};

export const Interactive: Story = {
  render: () => {
    const [current, setCurrent] = useState(0);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Stepper
          steps={[
            { label: 'Account' },
            { label: 'Profile' },
            { label: 'Review' },
            { label: 'Done' },
          ]}
          current={current}
          onChange={setCurrent}
        />
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
          <button
            type="button"
            style={{ padding: '0.5rem 1rem' }}
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          >
            Back
          </button>
          <button
            type="button"
            style={{ padding: '0.5rem 1rem' }}
            onClick={() => setCurrent((c) => Math.min(4, c + 1))}
          >
            Next
          </button>
        </div>
      </div>
    );
  },
};
