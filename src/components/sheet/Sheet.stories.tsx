import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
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

/** In right-to-left text, `start` is the right edge, and the sheet hides off that edge. */
export const TestRightToLeft: Story = {
  name: 'Test: Right to left',
  render: () => (
    <div dir="rtl">
      <Demo side="start" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sheet = within(canvasElement).getByRole('region', { name: 'Filters' });
    const right = () => sheet.getBoundingClientRect().right;
    await waitFor(() => expect(Math.abs(right() - document.documentElement.clientWidth)).toBeLessThan(1));
  },
};

/** The sheet sits against its edge, not centred as the browser's popover default would have it. */
export const TestEdges: Story = {
  name: 'Test: Edges',
  render: () => <Demo side="start" />,
  play: async ({ canvasElement }) => {
    const sheet = within(canvasElement).getByRole('region', { name: 'Filters' });
    await waitFor(() => expect(Math.abs(sheet.getBoundingClientRect().left)).toBeLessThan(1));
    await expect(sheet.getBoundingClientRect().top).toBeCloseTo(0, 0);
  },
};
