import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AlertDialog } from './AlertDialog';
import { Button } from '../button/Button';

const meta: Meta<typeof AlertDialog> = {
  title: 'Components/AlertDialog',
  component: AlertDialog,
  argTypes: {
    variant: { control: 'select', options: ['danger', 'primary'] },
    loading: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof AlertDialog>;

function Demo(props: Partial<React.ComponentProps<typeof AlertDialog>>) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete project</Button>
      <AlertDialog
        open={open}
        label="Delete this project?"
        description="This permanently removes the project and all of its data."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        {...props}
      />
    </>
  );
}

export const Danger: Story = { render: () => <Demo /> };
export const Primary: Story = { render: () => <Demo variant="primary" confirmLabel="Publish" label="Publish this project?" /> };
export const Loading: Story = { render: () => <Demo loading /> };

export const TestParts: Story = {
  name: 'Test: Parts',
  render: () => <Demo />,
  play: async () => {
    const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]')!;
    await expect(overlay.tagName).toBe('DIALOG');
    await expect(overlay).toHaveAttribute('role', 'alertdialog');
    await expect(overlay).toHaveAccessibleName();
    const names = [...overlay.querySelectorAll('[data-slot]')].map((el) => el.getAttribute('data-slot'));
    await expect(names).toEqual([
      'alert-dialog',
      'alert-dialog-header',
      'alert-dialog-title',
      'alert-dialog-description',
      'alert-dialog-close',
      'alert-dialog-footer',
      'button',
      'button',
    ]);
    // No body, so no lines around one.
    const edge = (name: string) => getComputedStyle(overlay.querySelector(`[data-slot="alert-dialog-${name}"]`)!);
    await expect(edge('header').borderBlockEndWidth).toBe('0px');
    await expect(edge('footer').borderBlockStartWidth).toBe('0px');
  },
};

const confirmed = fn();
const cancelled = fn();

export const TestConfirmIsNotCancel: Story = {
  name: 'Test: Confirming does not also cancel',
  render: () => {
    const [open, setOpen] = useState(true);
    return <AlertDialog open={open} label="Delete?" confirmLabel="Delete" onConfirm={() => { confirmed(); setOpen(false); }} onCancel={() => { cancelled(); setOpen(false); }} />;
  },
  play: async ({ canvasElement }) => {
    confirmed.mockClear();
    cancelled.mockClear();
    const dialog = canvasElement.querySelector('dialog')!;
    await waitFor(() => expect(dialog.open).toBe(true));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(dialog.open).toBe(false));
    await new Promise((r) => setTimeout(r, 60));
    await expect(confirmed).toHaveBeenCalledTimes(1);
    await expect(cancelled).not.toHaveBeenCalled();
  },
};
