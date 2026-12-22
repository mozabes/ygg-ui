import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Masonry } from './Masonry';

const meta: Meta<typeof Masonry> = { title: 'Components/Masonry', component: Masonry };
export default meta;
type Story = StoryObj;

const Box = ({ children, h }: { children?: ReactNode; h?: string }) => (
  <div style={{ padding: '0.75rem 1rem', height: h, background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>{children}</div>
);

const heights = ['6rem', '10rem', '4rem', '8rem', '5rem', '9rem', '7rem'];

export const Default: Story = {
  render: () => <div style={{ width: '40rem' }}><Masonry minColumnWidth="10rem" data-testid="masonry">{heights.map((h, i) => <Box key={i} h={h}>{i + 1}</Box>)}</Masonry></div>,
  play: async ({ canvas }) => {
    const lefts = heights.map((_, i) => Math.round(canvas.getByText(String(i + 1)).getBoundingClientRect().left));
    expect(new Set(lefts).size).toBe(3);
    // Every column starts at the very top.
    const tops = [...new Set(lefts)].map((l) => Math.min(...heights.map((_, i) => canvas.getByText(String(i + 1)).getBoundingClientRect()).filter((b) => Math.round(b.left) === l).map((b) => b.top)));
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(1);
  },
};
