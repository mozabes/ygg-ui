import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sheet } from './Sheet';
import { Button } from '../button/Button';

const meta: Meta<typeof Sheet> = {
  title: 'Components/Sheet',
  component: Sheet,
  argTypes: { side: { control: 'select', options: ['start', 'end', 'top', 'bottom'] } },
};
export default meta;
type Story = StoryObj<typeof Sheet>;

function Demo(props: Partial<React.ComponentProps<typeof Sheet>>) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen((o) => !o)}>Toggle sheet</Button>
      <Sheet open={open} label="Filters" {...props}>
        <div style={{ padding: '1rem', display: 'grid', gap: '0.5rem' }}>
          <strong>Filters</strong>
          <span style={{ color: 'var(--ygg-text-muted)' }}>Sheet content goes here.</span>
          <Button size="small" onClick={() => setOpen(false)}>Close</Button>
        </div>
      </Sheet>
    </>
  );
}

export const End: Story = { render: () => <Demo side="end" /> };
export const Start: Story = { render: () => <Demo side="start" /> };
export const Bottom: Story = { render: () => <Demo side="bottom" /> };
