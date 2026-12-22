import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Center } from './Center';

const meta: Meta<typeof Center> = { title: 'Components/Center', component: Center };
export default meta;
type Story = StoryObj;

const Box = ({ children, h }: { children?: ReactNode; h?: string }) => (
  <div style={{ padding: '0.75rem 1rem', height: h, background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>{children}</div>
);

export const Default: Story = {
  render: () => <Center minHeight="12rem" data-testid="center"><Box>In the middle</Box></Center>,
  play: async ({ canvas }) => {
    const outer = canvas.getByTestId('center').getBoundingClientRect();
    const inner = canvas.getByText('In the middle').getBoundingClientRect();
    expect(Math.abs(outer.top + outer.height / 2 - (inner.top + inner.height / 2))).toBeLessThan(1);
    expect(Math.abs(outer.left + outer.width / 2 - (inner.left + inner.width / 2))).toBeLessThan(1);
  },
};
