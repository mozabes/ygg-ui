import React, { useState } from 'react';
import { expect, userEvent, within, waitFor } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Drawer } from './Drawer';

const meta: Meta<typeof Drawer> = {
  title: 'Components/Drawer',
  component: Drawer,
  argTypes: {
    placement: {
      control: 'select',
      options: ['start', 'end', 'top', 'bottom'],
    },
    noHeader: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Drawer>;

export const TestDefault: Story = {
  name: 'Test: Default',
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)} style={{ color: 'white' }}>
          Open Drawer
        </button>
        <Drawer open={open} label="Drawer" onClose={() => setOpen(false)}>
          <p>This is the drawer content.</p>
        </Drawer>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    // Open the drawer
    await userEvent.click(canvas.getByRole('button', { name: 'Open Drawer' }));

    const dialog = body.getByRole('dialog', { name: 'Drawer' });
    await waitFor(() => expect(dialog).toBeVisible());

    // Close via the header close button
    await userEvent.click(body.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(dialog).not.toBeVisible());
  },
};

export const Default: Story = { ...TestDefault, name: undefined, play: undefined };

export const Start: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)} style={{ color: 'white' }}>
          Open Left Drawer
        </button>
        <Drawer open={open} label="Left drawer" placement="start" onClose={() => setOpen(false)}>
          <p>Slides in from the left.</p>
        </Drawer>
      </>
    );
  },
};

export const Top: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)} style={{ color: 'white' }}>
          Open Top Drawer
        </button>
        <Drawer open={open} label="Top drawer" placement="top" onClose={() => setOpen(false)}>
          <p>Slides in from the top.</p>
        </Drawer>
      </>
    );
  },
};

export const Bottom: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)} style={{ color: 'white' }}>
          Open Bottom Drawer
        </button>
        <Drawer open={open} label="Bottom drawer" placement="bottom" onClose={() => setOpen(false)}>
          <p>Slides in from the bottom.</p>
        </Drawer>
      </>
    );
  },
};

export const TestNoHeader: Story = {
  name: 'Test: NoHeader',
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)} style={{ color: 'white' }}>
          Open Headerless Drawer
        </button>
        <Drawer open={open} noHeader onClose={() => setOpen(false)}>
          <p>No header — click overlay or press Escape to close.</p>
        </Drawer>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    // Open the drawer
    await userEvent.click(canvas.getByRole('button', { name: 'Open Headerless Drawer' }));

    const dialog = body.getByRole('dialog');
    await waitFor(() => expect(dialog).toBeVisible());

    // Close via Escape key
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog).not.toBeVisible());
  },
};

export const NoHeader: Story = { ...TestNoHeader, name: undefined, play: undefined };

export const TestParts: Story = {
  name: 'Test: Parts',
  render: () => (
    <Drawer open label="Title" description="About it" footer="Footer">
      Body
    </Drawer>
  ),
  play: async () => {
    const overlay = document.querySelector('[data-slot="drawer-overlay"]')!;
    await expect(overlay.tagName).toBe('DIALOG');
    const names = [...overlay.querySelectorAll('[data-slot]')].map((el) => el.getAttribute('data-slot'));
    await expect(names).toEqual([
      'drawer',
      'drawer-header',
      'drawer-title',
      'drawer-description',
      'drawer-close',
      'drawer-body',
      'drawer-footer',
    ]);
  },
};
