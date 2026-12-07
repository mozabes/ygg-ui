import type { Meta, StoryObj } from '@storybook/react-vite';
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
