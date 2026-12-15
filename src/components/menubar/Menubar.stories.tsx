import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { Menubar } from './Menubar';

const meta: Meta<typeof Menubar> = {
  title: 'Components/Menubar',
  component: Menubar,
};
export default meta;
type Story = StoryObj<typeof Menubar>;

const undo = fn();

export const Default: Story = {
  args: {
    menus: [
      {
        label: 'File',
        items: [
          { label: 'New' },
          { label: 'Open…' },
          { label: 'Quit', divider: true },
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

export const TestKeyboard: Story = {
  name: 'Test: Keyboard',
  args: {
    'aria-label': 'Main',
    menus: [
      { label: 'File', items: [{ label: 'New', onClick: fn() }, { label: 'Quit', divider: true }] },
      { label: 'Edit', items: [{ label: 'Undo', onClick: undo }, { label: 'Redo', disabled: true }] },
    ],
  },
  play: async ({ canvas }) => {
    await userEvent.tab();
    expect(canvas.getByRole('menuitem', { name: 'File' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(canvas.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}{ArrowDown}');
    await waitFor(() => expect(canvas.getByRole('menuitem', { name: 'New' })).toHaveFocus());
    // Right, with a menu open, opens the next one.
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(canvas.getByRole('menuitem', { name: 'Undo' })).toHaveFocus());
    await userEvent.click(canvas.getByRole('menuitem', { name: 'Undo' }));
    expect(undo).toHaveBeenCalledOnce();
    await waitFor(() => expect(canvas.getByRole('menuitem', { name: 'Edit' })).toHaveFocus());
  },
};
