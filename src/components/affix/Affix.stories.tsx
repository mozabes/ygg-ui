import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Affix } from './Affix';

const meta: Meta<typeof Affix> = {
  title: 'Components/Affix',
  component: Affix,
  argTypes: { offsetTop: { control: 'number' } },
};
export default meta;
type Story = StoryObj<typeof Affix>;

export const Default: Story = {
  args: { offsetTop: 16 },
  render: (args) => (
    <div style={{ height: '150vh' }}>
      <Affix {...args}>
        <div
          style={{
            padding: '0.75rem 1rem',
            background: 'var(--ygg-panel-background-color)',
            border: '1px solid var(--ygg-panel-border-color)',
            borderRadius: '0.25rem',
          }}
        >
          I stick to the top on scroll
        </div>
      </Affix>
      <p style={{ marginTop: '1rem', color: 'var(--ygg-text-muted)' }}>Scroll the canvas.</p>
    </div>
  ),
};

export const TestKeepsItsRoom: Story = {
  name: 'Test: Keeps its room',
  ...Default,
  play: async ({ canvas }) => {
    const pinned = canvas.getByText('I stick to the top on scroll').parentElement!;
    const below = canvas.getByText('Scroll the canvas.');
    const before = below.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, 60);
    await waitFor(() => expect(pinned).toHaveAttribute('data-affixed'));
    expect(pinned.getBoundingClientRect().top).toBe(0);
    expect(below.getBoundingClientRect().top + window.scrollY).toBeCloseTo(before, 0);
    window.scrollTo(0, 0);
    await waitFor(() => expect(pinned).not.toHaveAttribute('data-affixed'));
  },
};
