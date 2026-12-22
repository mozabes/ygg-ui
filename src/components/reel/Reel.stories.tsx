import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Reel } from './Reel';

const meta: Meta<typeof Reel> = { title: 'Components/Reel', component: Reel };
export default meta;
type Story = StoryObj;

const Box = ({ children, h }: { children?: ReactNode; h?: string }) => (
  <div style={{ padding: '0.75rem 1rem', height: h, background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>{children}</div>
);

const names = ['Dune', 'Emma', 'Ulysses', 'Middlemarch', 'Persuasion', 'Beloved', 'Kim', 'Villette'];

export const Default: Story = {
  render: () => <div style={{ width: '24rem' }}><Reel aria-label="Books" itemWidth="8rem" snap>{names.map((n) => <Box key={n} h="10rem">{n}</Box>)}</Reel></div>,
  play: async ({ canvas }) => {
    const reel = canvas.getByRole('group', { name: 'Books' });
    expect(reel.scrollWidth).toBeGreaterThan(reel.clientWidth);
    await waitFor(() => expect(reel).toHaveAttribute('tabindex', '0'));
    expect(canvas.getByText('Kim').getBoundingClientRect().width).toBe(128);
  },
};

export const TestFits: Story = {
  name: 'Test: No tab stop when it fits',
  render: () => <Reel as="ul" aria-label="Short">{names.slice(0, 2).map((n) => <li key={n}><Box>{n}</Box></li>)}</Reel>,
  play: async ({ canvas }) => expect(canvas.getByRole('list', { name: 'Short' })).not.toHaveAttribute('tabindex'),
};
