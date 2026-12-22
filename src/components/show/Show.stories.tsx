import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Show } from './Show';

const meta: Meta<typeof Show> = { title: 'Components/Show', component: Show };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <>
      <Show below="40rem">Phone</Show>
      <Show above="40rem">Wider than a phone</Show>
      <Show above="60rem">Wider than a tablet</Show>
    </>
  ),
  play: async ({ canvas }) => {
    const shown = (text: string) => getComputedStyle(canvas.getByText(text)).display !== 'none';
    expect(shown('Phone')).toBe(innerWidth < 640);
    expect(shown('Wider than a phone')).toBe(innerWidth >= 640);
    expect(shown('Wider than a tablet')).toBe(innerWidth >= 960);
  },
};
