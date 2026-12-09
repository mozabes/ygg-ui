import { useState } from 'react';
import { expect } from 'storybook/test';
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
      'alert-dialog-body',
      'alert-dialog-footer',
    ]);
  },
};
