import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Eyebrow } from './Eyebrow';

const meta: Meta<typeof Eyebrow> = { title: 'Components/Eyebrow', component: Eyebrow };
export default meta;
type Story = StoryObj<typeof Eyebrow>;

export const Default: Story = {
  args: { children: 'Roadmap' },
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getByText('Roadmap').tagName).toBe('P');
  },
};
export const WithoutMarker: Story = { args: { children: 'Why', marker: false } };
