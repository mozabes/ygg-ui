import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Collapsible } from './Collapsible';
import { Button } from '../button/Button';

const meta: Meta<typeof Collapsible> = {
  title: 'Components/Collapsible',
  component: Collapsible,
  argTypes: { open: { control: 'boolean' } },
};
export default meta;
type Story = StoryObj<typeof Collapsible>;

function Demo() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ maxWidth: 420, display: 'grid', gap: '0.5rem' }}>
      <Button onClick={() => setOpen((o) => !o)}>{open ? 'Hide' : 'Show'} details</Button>
      <Collapsible open={open}>
        <div style={{ padding: '0.75rem', background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>
          Collapsible content animates its height between states.
        </div>
      </Collapsible>
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };
