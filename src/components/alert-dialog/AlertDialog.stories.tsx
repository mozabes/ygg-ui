import { useState } from 'react';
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
