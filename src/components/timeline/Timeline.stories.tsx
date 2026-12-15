import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Timeline } from './Timeline';

const meta: Meta<typeof Timeline> = { title: 'Components/Timeline', component: Timeline };
export default meta;
type Story = StoryObj<typeof Timeline>;

export const Default: Story = {
  args: {
    items: [
      { title: 'Seed planted', time: 'Jan 2026', description: 'The first commit.', variant: 'success' },
      { title: 'Roots', time: 'Mar 2026', description: 'Design tokens and themes.', variant: 'primary' },
      { title: 'Canopy', time: 'Nov 2026', description: 'Every component on CSS Modules.', variant: 'primary' },
      { title: 'Next', time: 'Soon', description: 'An aesthetic pass.' },
    ],
  },
};

export const TestOrder: Story = {
  name: 'Test: Order',
  args: { items: [{ title: 'First', time: 'Jan' }, { title: 'Second', description: 'Then this.' }] },
  play: async ({ canvas }) => {
    expect(canvas.getByRole('list').tagName).toBe('OL');
    expect(canvas.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['FirstJan', 'SecondThen this.']);
  },
};
