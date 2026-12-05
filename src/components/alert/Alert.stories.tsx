import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert } from './Alert';

const meta: Meta<typeof Alert> = {
  title: 'Components/Alert',
  component: Alert,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'danger', 'neutral'],
    },
    open: { control: 'boolean' },
    closable: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {
  args: {
    children: 'This is a standard alert.',
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Alert variant="primary">This is a primary alert.</Alert>
      <Alert variant="success">Operation completed successfully!</Alert>
      <Alert variant="warning">Careful — this action is irreversible.</Alert>
      <Alert variant="danger">Something went wrong. Please try again.</Alert>
      <Alert variant="neutral">Here is some neutral information.</Alert>
    </div>
  ),
};

export const Closable: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div>
        <Alert variant="warning" open={open} closable onClose={() => setOpen(false)}>
          This alert can be dismissed.
        </Alert>
        {!open && (
          <button onClick={() => setOpen(true)} style={{ marginTop: '1rem', color: 'white' }}>
            Show again
          </button>
        )}
      </div>
    );
  },
};

export const WithIcon: Story = {
  args: {
    variant: 'success',
    icon: (
      <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    children: 'Changes saved successfully.',
  },
};

export const WithContent: Story = {
  args: {
    variant: 'danger',
    closable: true,
    children: (
      <div>
        <strong>Error:</strong> Your session has expired. Please{' '}
        <a href="#" style={{ color: 'inherit', textDecoration: 'underline' }}>
          log in again
        </a>{' '}
        to continue.
      </div>
    ),
  },
};
