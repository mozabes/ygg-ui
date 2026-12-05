import type { Meta, StoryObj } from '@storybook/react-vite';
import { BackToTop } from './BackToTop';

const meta: Meta<typeof BackToTop> = {
  title: 'Components/BackToTop',
  component: BackToTop,
  argTypes: { threshold: { control: 'number' }, label: { control: 'text' } },
};
export default meta;
type Story = StoryObj<typeof BackToTop>;

export const Default: Story = {
  // threshold 0 so the button is visible without scrolling the story canvas
  args: { threshold: 0 },
  render: (args) => (
    <div style={{ height: '150vh' }}>
      <p style={{ color: 'var(--ygg-text-muted)' }}>Scroll down — the button appears bottom-right.</p>
      <BackToTop {...args} />
    </div>
  ),
};
