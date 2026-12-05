import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tour } from './Tour';
import { Button } from '../button/Button';

const meta: Meta<typeof Tour> = { title: 'Components/Tour', component: Tour };
export default meta;
type Story = StoryObj<typeof Tour>;

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: 'flex', gap: '1rem', padding: '6rem 2rem' }}>
        <Button id="tour-start" variant="primary" onClick={() => setOpen(true)}>Start tour</Button>
        <Button id="tour-save">Save</Button>
        <Button id="tour-share" variant="neutral">Share</Button>
        <Tour
          open={open}
          onClose={() => setOpen(false)}
          steps={[
            { title: 'Welcome', content: 'A centred step has no target.' },
            { target: '#tour-save', title: 'Save', content: 'Saves your work.' },
            { target: '#tour-share', title: 'Share', content: 'Sends a link.', placement: 'right' },
          ]}
        />
      </div>
    );
  },
};
