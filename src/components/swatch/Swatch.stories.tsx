import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Swatch } from './Swatch';

const meta: Meta<typeof Swatch> = { title: 'Components/Swatch', component: Swatch };
export default meta;
type Story = StoryObj<typeof Swatch>;

export const AllHues: Story = {
  render: () => (
    <>
      <Swatch hue="coral" /> <Swatch hue="amber" /> <Swatch hue="mint" /> <Swatch hue="sky" /> <Swatch hue="violet" />
    </>
  ),
};

export const TestDecorative: Story = {
  name: 'Test: Decorative',
  render: () => (
    <>
      <Swatch hue="coral" data-testid="coral" /> <Swatch hue="mint" data-testid="mint" />
    </>
  ),
  play: async ({ canvas }) => {
    const [coral, mint] = ['coral', 'mint'].map((id) => canvas.getByTestId(id));
    expect(coral).toHaveAttribute('aria-hidden', 'true');
    expect(getComputedStyle(coral).backgroundColor).not.toBe(getComputedStyle(mint).backgroundColor);
  },
};
