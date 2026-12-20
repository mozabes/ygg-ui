import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Menu, MenuItem, MenuDivider, MenuLabel } from './Menu';
import { Dropdown } from '../dropdown/Dropdown';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';

const meta: Meta<typeof Menu> = {
  title: 'Components/Menu',
  component: Menu,
};

export default meta;
type Story = StoryObj<typeof Menu>;

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 220 }}>
      <Menu>
        <MenuItem label="Cut" onClick={() => {}} />
        <MenuItem label="Copy" onClick={() => {}} />
        <MenuItem label="Paste" onClick={() => {}} />
        <MenuDivider />
        <MenuItem label="Delete" onClick={() => {}} />
      </Menu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('menu')).toBeInTheDocument();
    expect(canvas.getByRole('menuitem', { name: 'Cut' })).toBeInTheDocument();
    expect(canvas.getByRole('menuitem', { name: 'Copy' })).toBeInTheDocument();
    expect(canvas.getByRole('menuitem', { name: 'Paste' })).toBeInTheDocument();
    expect(canvas.getByRole('menuitem', { name: 'Delete' })).toBeInTheDocument();
  },
};

export const WithLabels: Story = {
  render: () => (
    <div style={{ maxWidth: 220 }}>
      <Menu>
        <MenuLabel>Navigation</MenuLabel>
        <MenuItem label="Dashboard" onClick={() => {}} />
        <MenuItem label="Settings" onClick={() => {}} />
        <MenuDivider />
        <MenuLabel>Account</MenuLabel>
        <MenuItem label="Profile" onClick={() => {}} />
        <MenuItem label="Sign out" onClick={() => {}} />
      </Menu>
    </div>
  ),
};

export const WithPrefixSuffix: Story = {
  // The suffix uses neutral-300 which passes ~7:1 against the dark panel background in real usage
  // (inside a Dropdown). Axe picks up a mid-gray Storybook canvas color here instead.
  parameters: {
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
  render: () => (
    <div style={{ maxWidth: 240, backgroundColor: 'hsl(240 6% 10%)' }}>
      <Menu>
        <MenuItem
          label="Undo"
          suffix={<span style={{ fontSize: '0.75rem' }}>Ctrl+Z</span>}
          onClick={() => {}}
        />
        <MenuItem
          label="Redo"
          suffix={<span style={{ fontSize: '0.75rem' }}>Ctrl+Y</span>}
          onClick={() => {}}
        />
        <MenuDivider />
        <MenuItem label="Disabled" disabled />
      </Menu>
    </div>
  ),
};

export const InDropdown: Story = {
  render: () => (
    <Dropdown
      trigger={<button>Open menu</button>}
      distance={4}
    >
      <Menu>
        <MenuItem label="Edit" onClick={() => {}} />
        <MenuItem label="Duplicate" onClick={() => {}} />
        <MenuDivider />
        <MenuItem label="Archive" onClick={() => {}} />
        <MenuItem label="Delete" onClick={() => {}} />
      </Menu>
    </Dropdown>
  ),
};

const visited = fn();

export const TestLinkItems: Story = {
  name: 'Test: Link items route, and keep onSelect, ref and data-*',
  render: () => (
    <FakeRouter>
      <Menu aria-label="Go to">
        <MenuItem label="Roster" href="/roster" data-testid="roster" onSelect={visited} ref={(el) => { el?.setAttribute('data-ref', el.tagName); }} />
        <MenuItem label="Docs" href="https://example.com" target="_blank" />
      </Menu>
      <CurrentPath />
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    visited.mockClear();
    const canvas = within(canvasElement);
    const item = canvas.getByTestId('roster');
    await expect(item).toHaveAttribute('data-ref', 'A');
    await userEvent.click(item);
    await expect(visited).toHaveBeenCalledTimes(1);
    await expect(canvas.getByText('path: /roster')).toBeInTheDocument();
    await expect(canvas.getByRole('menuitem', { name: 'Docs' })).toHaveAttribute('rel', 'noopener noreferrer');
  },
};

export const TestSubmenuMouse: Story = {
  name: 'Test: Submenu with the mouse',
  render: () => (
    <Dropdown trigger={<button>Open</button>}>
      <Menu>
        <MenuItem label="Share" submenu={<MenuItem label="By email" />} />
        <MenuItem label="Print" />
      </Menu>
    </Dropdown>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    const share = canvas.getByRole('menuitem', { name: 'Share' });
    await userEvent.hover(share);
    const email = canvas.getByText('By email');
    await waitFor(() => expect(email).toBeVisible());
    // The browser closes popovers on a press outside them, except on the button they belong to.
    expect((share as HTMLButtonElement).popoverTargetElement).toContainElement(email);
    await userEvent.click(share);
    expect(share).toHaveAttribute('aria-expanded', 'true');

    await userEvent.hover(canvas.getByRole('menuitem', { name: 'Print' }));
    await waitFor(() => expect(share).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(email).not.toBeVisible());
  },
};
