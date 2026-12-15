import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { VisuallyHidden } from './VisuallyHidden';

const meta: Meta<typeof VisuallyHidden> = {
  title: 'Components/VisuallyHidden',
  component: VisuallyHidden,
};
export default meta;
type Story = StoryObj<typeof VisuallyHidden>;

export const Default: Story = {
  render: () => (
    <p>
      The next phrase is hidden visually but read by screen readers:{' '}
      <VisuallyHidden>only assistive tech can hear me</VisuallyHidden>
      <span style={{ color: 'var(--ygg-text-muted)' }}>(inspect the DOM to see it)</span>
    </p>
  ),
};

export const TestNamesAButton: Story = {
  name: 'Test: Names a button',
  render: () => (
    <button type="button">
      × <VisuallyHidden>Remove filter</VisuallyHidden>
    </button>
  ),
  play: async ({ canvas }) => {
    const hidden = canvas.getByText('Remove filter');
    expect(canvas.getByRole('button')).toHaveAccessibleName(/Remove filter/);
    expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};
