import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Button } from '../button/Button';
import { Hero } from './Hero';

const meta: Meta<typeof Hero> = { title: 'Components/Hero', component: Hero };
export default meta;
type Story = StoryObj<typeof Hero>;

export const Default: Story = {
  args: {
    eyebrow: 'Vector animation',
    title: 'Small files in, beautiful animation out.',
    lede: 'A text format an agent can write, a binary one that loads fast, and players that match the reference.',
    actions: (
      <>
        <Button variant="primary" href="/learn">Learn how it works</Button>
        <Button href="https://example.com">GitHub</Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('Small files in');
    expect(canvas.getByRole('button', { name: 'Learn how it works' })).toBeInTheDocument();
  },
};
export const Centered: Story = { args: { ...Default.args, align: 'center' } };
