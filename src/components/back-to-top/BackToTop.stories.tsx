import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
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

export const TestScrollsUp: Story = {
  name: 'Test: Scrolls up',
  ...Default,
  args: { threshold: 20 },
  play: async ({ canvas }) => {
    expect(canvas.queryByRole('button')).toBeNull();
    window.scrollTo(0, 200);
    const button = await canvas.findByRole('button', { name: 'Back to top' });
    await userEvent.click(button);
    await waitFor(() => expect(window.scrollY).toBe(0), { timeout: 3000 });
    await waitFor(() => expect(canvas.queryByRole('button')).toBeNull());
  },
};
