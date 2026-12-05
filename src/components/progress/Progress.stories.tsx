import type { Meta, StoryObj } from '@storybook/react-vite';
import { Progress } from './Progress';

const meta: Meta<typeof Progress> = {
  title: 'Components/Progress',
  component: Progress,
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    variant: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'danger', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    indeterminate: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Progress>;

export const Default: Story = {
  args: {
    value: 60,
    label: 'Uploading...',
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 400 }}>
      <Progress value={20} variant="primary" label="Primary" />
      <Progress value={40} variant="success" label="Success" />
      <Progress value={60} variant="warning" label="Warning" />
      <Progress value={80} variant="danger" label="Danger" />
      <Progress value={50} variant="neutral" label="Neutral" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 400 }}>
      <Progress value={50} size="small" label="Small" />
      <Progress value={50} size="medium" label="Medium" />
      <Progress value={50} size="large" label="Large" />
    </div>
  ),
};

export const Indeterminate: Story = {
  args: {
    indeterminate: true,
    label: 'Loading...',
  },
};

export const Complete: Story = {
  args: {
    value: 100,
    variant: 'success',
    label: 'Complete',
  },
};
