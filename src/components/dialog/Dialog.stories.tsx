import React, { useState } from 'react';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Dialog } from './Dialog';
import { Button } from '../button/Button';

const meta: Meta<typeof Dialog> = {
  title: 'Components/Dialog',
  component: Dialog,
  argTypes: {
    open: { control: 'boolean' },
    noHeader: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Dialog>;

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open Dialog</Button>
        <Dialog open={open} label="Dialog title" onClose={() => setOpen(false)}>
          <p>This is the dialog content.</p>
        </Dialog>
      </>
    );
  },
};

export const TestWithContent: Story = {
  name: 'Test: WithContent',
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open Dialog</Button>
        <Dialog open={open} label="Confirm action" onClose={() => setOpen(false)}>
          <p style={{ marginBottom: '1rem' }}>
            Are you sure you want to proceed? This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <Button variant="neutral" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>Confirm</Button>
          </div>
        </Dialog>
      </>
    );
  },
};

export const WithContent: Story = { ...TestWithContent, name: undefined, play: undefined };

export const NoHeader: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open Headerless Dialog</Button>
        <Dialog open={open} noHeader label="Notice" onClose={() => setOpen(false)}>
          <p>This dialog has no header. Click the overlay or press Escape to close.</p>
        </Dialog>
      </>
    );
  },
};

export const Nested: Story = {
  render: () => {
    const [outerOpen, setOuterOpen] = useState(false);
    const [innerOpen, setInnerOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOuterOpen(true)}>Open Outer Dialog</Button>
        <Dialog open={outerOpen} label="Outer dialog" onClose={() => setOuterOpen(false)}>
          <p style={{ marginBottom: '1rem' }}>This is the outer dialog.</p>
          <Button onClick={() => setInnerOpen(true)}>Open Inner Dialog</Button>
          <Dialog open={innerOpen} label="Inner dialog" onClose={() => setInnerOpen(false)}>
            <p>This is a nested dialog. Only Escape on the topmost dialog will work.</p>
          </Dialog>
        </Dialog>
      </>
    );
  },
};

export const TestParts: Story = {
  name: 'Test: Parts',
  render: () => (
    <Dialog open label="Title" description="About it" footer="Footer">
      Body
    </Dialog>
  ),
  play: async () => {
    const overlay = document.querySelector('[data-slot="dialog-overlay"]')!;
    await expect(overlay.tagName).toBe('DIALOG');
    const names = [...overlay.querySelectorAll('[data-slot]')].map((el) => el.getAttribute('data-slot'));
    await expect(names).toEqual([
      'dialog',
      'dialog-header',
      'dialog-title',
      'dialog-description',
      'dialog-close',
      'dialog-body',
      'dialog-footer',
    ]);
  },
};

const closes = fn();

/** `onClose` means "someone asked to close": once per request, and never for a close the app made itself. */
export const TestCloseOnce: Story = {
  name: 'Test: onClose fires once, and not for your own close',
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Dialog open={open} label="Rename" onClose={() => { closes(); setOpen(false); }} footer={<Button onClick={() => setOpen(false)}>Save</Button>}>
          <input aria-label="Name" defaultValue="Draft" />
        </Dialog>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const opener = within(canvasElement).getByRole('button', { name: 'Open' });
    const dialog = canvasElement.querySelector('dialog')!;
    const settled = () => new Promise((r) => setTimeout(r, 60));

    closes.mockClear();
    await userEvent.click(opener);
    await waitFor(() => expect(dialog.open).toBe(true));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(dialog.open).toBe(false));
    await settled();
    await expect(closes).toHaveBeenCalledTimes(1);

    closes.mockClear();
    await userEvent.click(opener);
    await waitFor(() => expect(dialog.open).toBe(true));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(dialog.open).toBe(false));
    await settled();
    await expect(closes).not.toHaveBeenCalled();
  },
};

export const TestDragOut: Story = {
  name: 'Test: A drag that ends on the backdrop does not close',
  render: () => (
    <Dialog open label="Rename" onClose={closes}>
      <input aria-label="Name" defaultValue="Draft" />
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    closes.mockClear();
    const dialog = canvasElement.querySelector('dialog')!;
    await waitFor(() => expect(dialog.open).toBe(true));
    const input = within(dialog).getByLabelText('Name');
    // What the browser sends for a text selection let go outside the panel.
    await fireEvent.pointerDown(input);
    await fireEvent.pointerUp(dialog);
    await fireEvent.click(dialog);
    await expect(closes).not.toHaveBeenCalled();
    await fireEvent.pointerDown(dialog);
    await fireEvent.pointerUp(dialog);
    await fireEvent.click(dialog);
    await expect(closes).toHaveBeenCalledTimes(1);
  },
};
