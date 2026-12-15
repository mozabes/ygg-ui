import React from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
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
