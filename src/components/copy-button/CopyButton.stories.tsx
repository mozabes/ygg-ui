import type { Meta, StoryObj } from '@storybook/react-vite';
import { CopyButton } from './CopyButton';

const meta: Meta<typeof CopyButton> = {
  title: 'Components/CopyButton',
  component: CopyButton,
  argTypes: { size: { control: 'select', options: ['small', 'medium', 'large'] } },
};
export default meta;
type Story = StoryObj<typeof CopyButton>;

export const Default: Story = { args: { value: 'npm install ygg-ui' } };
export const CustomLabels: Story = {
  args: { value: 'ygg', label: 'Copy token', copiedLabel: 'Copied it!' },
};
