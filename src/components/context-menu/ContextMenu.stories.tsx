import React from 'react';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ContextMenu } from './ContextMenu';
import { Menu, MenuItem, MenuDivider, MenuLabel } from '../menu/Menu';

const meta: Meta<typeof ContextMenu> = {
  title: 'Components/ContextMenu',
  component: ContextMenu,
  decorators: [
    (Story) => (
      <div style={{ padding: '4rem 2rem' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ContextMenu>;

const triggerAreaStyles: React.CSSProperties = {
  padding: '4rem 2rem',
  border: '2px dashed var(--ygg-input-border-color)',
  borderRadius: '0.25rem',
  color: 'var(--ygg-text-muted)',
  textAlign: 'center',
  userSelect: 'none',
};

export const TestDefault: Story = {
  name: 'Test: Default',
  render: () => (
    <ContextMenu
      menu={
        <Menu>
          <MenuLabel>Actions</MenuLabel>
          <MenuItem label="Edit" onClick={() => {}} />
          <MenuItem label="Duplicate" onClick={() => {}} />
          <MenuDivider />
          <MenuItem label="Delete" onClick={() => {}} />
        </Menu>
      }
    >
      <div style={triggerAreaStyles}>Right-click anywhere in this area</div>
    </ContextMenu>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const triggerArea = canvas.getByText('Right-click anywhere in this area');

    // Right-click opens the context menu
    await userEvent.pointer({ target: triggerArea, keys: '[MouseRight]' });

    const menu = body.getByRole('menu');
    await waitFor(() => expect(menu).toBeVisible());
    await expect(body.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();

    // Escape closes the context menu
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(menu).not.toBeVisible());
  },
};

export const Default: Story = { ...TestDefault, name: undefined, play: undefined };

/** iOS sends no `contextmenu` event, so a resting finger opens the menu. Lifting it clicks nothing. */
export const TestLongPress: Story = {
  name: 'Test: Long press',
  args: { onClick: fn() },
  render: ({ onClick }) => (
    <ContextMenu menu={<Menu><MenuItem label="Edit" submenu={<MenuItem label="Title" />} /></Menu>}>
      <button type="button" style={{ ...triggerAreaStyles, background: 'none' }} onClick={onClick as never}>Hold here</button>
    </ContextMenu>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const target = canvas.getByRole('button', { name: 'Hold here' });
    const menu = canvasElement.querySelector('[role="menu"]')!;
    const at = { pointerType: 'touch', isPrimary: true, bubbles: true, clientX: 60, clientY: 60 };

    // A finger that moves is scrolling.
    fireEvent.pointerDown(target, at);
    fireEvent.pointerMove(target, { ...at, clientY: 90 });
    await new Promise((r) => setTimeout(r, 650));
    expect(menu).not.toBeVisible();

    fireEvent.pointerDown(target, at);
    await waitFor(() => expect(menu).toBeVisible(), { timeout: 2000 });
    fireEvent.pointerUp(target, at);
    fireEvent.click(target);
    expect(args.onClick).not.toHaveBeenCalled();
    expect(menu).toBeVisible();

    // Choosing from a submenu closes both.
    await userEvent.click(canvas.getByRole('menuitem', { name: 'Edit' }));
    await userEvent.click(await canvas.findByRole('menuitem', { name: 'Title' }));
    await waitFor(() => expect(canvasElement.querySelectorAll(':popover-open')).toHaveLength(0));

    fireEvent.click(target);
    expect(args.onClick).toHaveBeenCalledOnce();
  },
};
