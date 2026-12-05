import type { Meta, StoryObj } from '@storybook/react-vite';
import { Menubar } from './Menubar';

const meta: Meta<typeof Menubar> = {
  title: 'Components/Menubar',
  component: Menubar,
};
export default meta;
type Story = StoryObj<typeof Menubar>;

export const Default: Story = {
  args: {
    menus: [
      {
        label: 'File',
        items: [
          { label: 'New' },
          { label: 'Open…' },
          { label: '', divider: true },
          { label: 'Quit' },
        ],
      },
      {
        label: 'Edit',
        items: [{ label: 'Undo' }, { label: 'Redo', disabled: true }, { label: 'Find…' }],
      },
      { label: 'View', items: [{ label: 'Zoom in' }, { label: 'Zoom out' }] },
    ],
  },
};
