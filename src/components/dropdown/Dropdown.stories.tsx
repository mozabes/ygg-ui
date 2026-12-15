import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Dropdown } from './Dropdown';
import { Menu, MenuItem, MenuDivider, MenuLabel } from '../menu/Menu';
import { Button } from '../button/Button';

const meta: Meta<typeof Dropdown> = {
  title: 'Components/Dropdown',
  component: Dropdown,
  argTypes: {
    placement: {
      control: 'select',
      options: ['bottom-start', 'bottom-end', 'bottom', 'top-start', 'top-end', 'top', 'left', 'right'],
    },
    disabled: { control: 'boolean' },
    distance: { control: 'number' },
  },
  decorators: [
    (Story) => (
      <div style={{ padding: '10rem 2rem' }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Dropdown>;

const SampleMenu = () => (
  <Menu>
    <MenuItem label="Cut" shortcut="⌘X" />
    <MenuItem label="Copy" shortcut="⌘C" />
    <MenuItem label="Paste" shortcut="⌘V" disabled />
    <MenuDivider />
    <MenuItem label="Delete" danger />
  </Menu>
);

export const TestDefault: Story = {
  name: 'Test: Default',
  args: {
    trigger: <Button caret>Edit</Button>,
    children: <SampleMenu />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Edit' });
    // Menu state is announced from the button itself, not from a wrapper around it.
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
    // The menu is named after the button that opened it.
    await expect(canvas.getByRole('menu', { name: 'Edit' })).toBeInTheDocument();
    const cut = canvas.getByRole('menuitem', { name: /Cut/ });
    await waitFor(() => expect(cut).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: /Copy/ })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(cut).not.toBeVisible());
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

export const Default: Story = { ...TestDefault, name: undefined, play: undefined };

export const BottomEnd: Story = {
  args: { trigger: <Button caret>Options</Button>, children: <SampleMenu />, placement: 'bottom-end' },
};

export const TopStart: Story = {
  args: { trigger: <Button caret>Menu</Button>, children: <SampleMenu />, placement: 'top-start' },
};

export const WithDistance: Story = {
  args: { trigger: <Button caret>Spaced</Button>, children: <SampleMenu />, distance: 12 },
};

export const Disabled: Story = {
  args: { trigger: <Button caret>Disabled</Button>, children: <SampleMenu />, disabled: true },
};

export const Submenus: Story = {
  render: () => {
    const [wrap, setWrap] = useState(true);
    return (
      <Dropdown trigger={<Button caret>View</Button>}>
        <Menu>
          <MenuLabel>Layout</MenuLabel>
          <MenuItem label="Word wrap" checked={wrap} onSelect={() => setWrap(!wrap)} />
          <MenuItem
            label="Zoom"
            submenu={
              <>
                <MenuItem label="Zoom in" shortcut="⌘+" />
                <MenuItem label="Zoom out" shortcut="⌘-" />
                <MenuItem label="Reset" />
              </>
            }
          />
          <MenuDivider />
          <MenuItem label="Close window" />
        </Menu>
      </Dropdown>
    );
  },
};

export const Controlled: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Dropdown trigger={<Button caret>Controlled</Button>} open={open} onOpenChange={setOpen}>
          <SampleMenu />
        </Dropdown>
        <span style={{ color: 'var(--ygg-text-muted)', fontSize: '0.875rem' }}>{open ? 'Open' : 'Closed'}</span>
      </div>
    );
  },
};

export const TestRef: StoryObj = {
  name: 'Test: ref reaches the element that takes the props',
  render: () => <Dropdown trigger={<Button>Open</Button>} ref={(el) => { el?.setAttribute('data-ref', 'yes'); }} data-testid="panel"><Menu><MenuItem label="One" /></Menu></Dropdown>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('panel')).toHaveAttribute('data-ref', 'yes');
  },
};
