import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { ErrorState } from './ErrorState';
import { Button } from '../button/Button';

const meta: Meta<typeof ErrorState> = {
  title: 'Components/ErrorState',
  component: ErrorState,
};
export default meta;
type Story = StoryObj<typeof ErrorState>;

export const Default: Story = {
  args: { title: 'Something went wrong', description: 'We could not load your projects.' },
};

export const WithAction: Story = {
  render: () => (
    <ErrorState title="Something went wrong" description="We could not load your projects.">
      <Button variant="primary">Try again</Button>
    </ErrorState>
  ),
};

export const TestAnnounced: Story = {
  name: 'Test: Announced',
  ...WithAction,
  play: async ({ canvas }) => {
    const alert = canvas.getByRole('alert');
    expect(alert).toHaveTextContent('Something went wrong');
    expect(alert).toContainElement(canvas.getByRole('button', { name: 'Try again' }));
  },
};
