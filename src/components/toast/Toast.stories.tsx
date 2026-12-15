import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../button/Button';
import { Dialog } from '../dialog/Dialog';
import { ToastProvider, useToast } from './Toast';

function ToastDemo() {
  const { toast } = useToast();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <button onClick={() => toast({ message: 'This is a neutral toast.' })}>
        Neutral
      </button>
      <button onClick={() => toast({ variant: 'primary', message: 'Primary notification.' })}>
        Primary
      </button>
      <button onClick={() => toast({ variant: 'success', message: 'Saved successfully!' })}>
        Success
      </button>
      <button onClick={() => toast({ variant: 'warning', message: 'Careful with that.' })}>
        Warning
      </button>
      <button onClick={() => toast({ variant: 'danger', message: 'Something went wrong.' })}>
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
      <button onClick={() => toast({ message: '2s toast', duration: 2000 })}>
        2 seconds
      </button>
      <button onClick={() => toast({ message: '10s toast', duration: 10000 })}>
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

const undone = fn();

function OverDialog() {
  const { toast } = useToast();
  return (
    <Dialog open label="Trip" onClose={() => {}}>
      <Button onClick={() => toast({ message: 'Stop removed', action: { label: 'Undo', onClick: undone } })}>Remove stop</Button>
    </Dialog>
  );
}

/** A modal makes everything outside it inert, so the toast has to be inside it to be clicked. */
export const TestOverDialog: Story = {
  name: 'Test: A toast over a dialog can be clicked',
  render: () => <OverDialog />,
  play: async ({ canvasElement }) => {
    undone.mockClear();
    const dialog = canvasElement.querySelector('dialog')!;
    await waitFor(() => expect(dialog.open).toBe(true));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove stop' }));
    const undo = await within(dialog).findByRole('button', { name: 'Undo' });
    const { left, top, width, height } = undo.getBoundingClientRect();
    // Not covered, and not inert: the point under the pointer really is the button.
    await waitFor(() => expect(undo.contains(document.elementFromPoint(left + width / 2, top + height / 2))).toBe(true));
    await userEvent.click(undo);
    await expect(undone).toHaveBeenCalledTimes(1);
  },
};
