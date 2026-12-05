import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from './Textarea';

const meta: Meta<typeof Textarea> = {
  title: 'Components/Textarea',
  component: Textarea,
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    resize: {
      control: 'select',
      options: ['none', 'vertical', 'horizontal', 'both'],
    },
    rows: { control: 'number' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    required: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
  args: {
    placeholder: 'Enter text...',
  },
};

export const WithLabel: Story = {
  args: {
    label: 'Comments',
    placeholder: 'Leave a comment...',
  },
};

export const WithHelpText: Story = {
  args: {
    label: 'Bio',
    placeholder: 'Tell us about yourself',
    helpText: 'Max 500 characters.',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled',
    value: 'Cannot edit this content.',
    disabled: true,
  },
};

export const Resize: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Textarea label="No resize" resize="none" placeholder="Cannot resize" />
      <Textarea label="Vertical" resize="vertical" placeholder="Vertical resize" />
      <Textarea label="Both" resize="both" placeholder="Resize both ways" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Textarea size="small" placeholder="Small" rows={3} />
      <Textarea size="medium" placeholder="Medium" rows={3} />
      <Textarea size="large" placeholder="Large" rows={3} />
    </div>
  ),
};
