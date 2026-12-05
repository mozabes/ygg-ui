import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToastProvider, useToast } from './Toast';

function ToastDemo() {
  const { toast } = useToast();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <button style={{ color: 'white' }} onClick={() => toast({ message: 'This is a neutral toast.' })}>
        Neutral
      </button>
      <button style={{ color: 'white' }} onClick={() => toast({ variant: 'primary', message: 'Primary notification.' })}>
        Primary
      </button>
      <button style={{ color: 'white' }} onClick={() => toast({ variant: 'success', message: 'Saved successfully!' })}>
        Success
      </button>
      <button style={{ color: 'white' }} onClick={() => toast({ variant: 'warning', message: 'Careful with that.' })}>
        Warning
      </button>
      <button style={{ color: 'white' }} onClick={() => toast({ variant: 'danger', message: 'Something went wrong.' })}>
        Danger
      </button>
    </div>
  );
}

function ToastWithIconDemo() {
  const { toast } = useToast();
  const checkIcon = (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
  return (
    <button
      style={{ color: 'white' }}
      onClick={() =>
        toast({ variant: 'success', message: 'Changes saved.', icon: checkIcon })
      }
    >
      Toast with icon
    </button>
  );
}

function ToastDurationDemo() {
  const { toast } = useToast();
  return (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      <button style={{ color: 'white' }} onClick={() => toast({ message: '2s toast', duration: 2000 })}>
        2 seconds
      </button>
      <button style={{ color: 'white' }} onClick={() => toast({ message: '10s toast', duration: 10000 })}>
        10 seconds
      </button>
    </div>
  );
}

const meta: Meta = {
  title: 'Components/Toast',
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => <ToastDemo />,
};

export const WithIcon: Story = {
  render: () => <ToastWithIconDemo />,
};

export const CustomDuration: Story = {
  render: () => <ToastDurationDemo />,
};
