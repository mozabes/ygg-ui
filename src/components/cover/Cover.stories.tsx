import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Cover } from './Cover';

const meta: Meta<typeof Cover> = { title: 'Components/Cover', component: Cover };
export default meta;
type Story = StoryObj;

const Box = ({ children, h }: { children?: ReactNode; h?: string }) => (
  <div style={{ padding: '0.75rem 1rem', height: h, background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>{children}</div>
);

export const Default: Story = {
  render: () => <Cover minHeight="24rem" data-testid="cover" top={<Box h="4rem">Top</Box>} bottom="Fine print"><Box>Body</Box></Cover>,
  play: async ({ canvas }) => {
    const outer = canvas.getByTestId('cover').getBoundingClientRect();
    const body = canvas.getByText('Body').getBoundingClientRect();
    // The middle of the whole, though the top is taller than the bottom.
    expect(Math.abs(outer.top + outer.height / 2 - (body.top + body.height / 2))).toBeLessThan(1);
    expect(outer.height).toBe(384);
  },
};

export const TestGrowsWithContent: Story = {
  name: 'Test: Grows with content',
  render: () => <Cover minHeight="10rem" data-testid="cover" top="Top"><Box h="20rem">Tall</Box></Cover>,
  play: async ({ canvas }) => {
    expect(canvas.getByTestId('cover').getBoundingClientRect().height).toBeGreaterThan(320);
    expect(canvas.getByText('Top').getBoundingClientRect().bottom).toBeLessThanOrEqual(canvas.getByText('Tall').getBoundingClientRect().top);
  },
};
