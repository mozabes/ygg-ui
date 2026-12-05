import type { Meta, StoryObj } from '@storybook/react-vite';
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
