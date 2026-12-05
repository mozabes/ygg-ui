import React, { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CommandPalette, Command } from './CommandPalette';
import { Button } from '../button/Button';

const meta: Meta<typeof CommandPalette> = {
  title: 'Components/CommandPalette',
  component: CommandPalette,
  argTypes: {
    open: { control: 'boolean' },
    placeholder: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<typeof CommandPalette>;

const sampleCommands: Command[] = [
  {
    id: 'nav-home',
    label: 'Home',
    description: 'Go to the home page',
    group: 'Navigation',
    onSelect: () => alert('Navigate: Home'),
  },
  {
    id: 'nav-settings',
    label: 'Settings',
    description: 'Open application settings',
    group: 'Navigation',
    onSelect: () => alert('Navigate: Settings'),
  },
  {
    id: 'nav-profile',
    label: 'Profile',
    description: 'View your profile',
    group: 'Navigation',
    onSelect: () => alert('Navigate: Profile'),
  },
  {
    id: 'action-new-file',
    label: 'New File',
    description: 'Create a new file',
    group: 'Actions',
    onSelect: () => alert('Action: New File'),
  },
  {
    id: 'action-new-folder',
    label: 'New Folder',
    description: 'Create a new folder',
    group: 'Actions',
    onSelect: () => alert('Action: New Folder'),
  },
  {
    id: 'action-save',
    label: 'Save',
    description: 'Save the current file',
    group: 'Actions',
    onSelect: () => alert('Action: Save'),
  },
  {
    id: 'help-docs',
    label: 'Documentation',
    description: 'Browse the documentation',
    group: 'Help',
    onSelect: () => alert('Help: Documentation'),
  },
  {
    id: 'help-shortcuts',
    label: 'Keyboard Shortcuts',
    description: 'View all keyboard shortcuts',
    group: 'Help',
    onSelect: () => alert('Help: Keyboard Shortcuts'),
  },
];

export const TestDefault: Story = {
  name: 'Test: Default',
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open Command Palette (⌘K)</Button>
        <CommandPalette
          open={open}
          commands={sampleCommands}
          onClose={() => setOpen(false)}
        />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    // Open the palette
    await userEvent.click(canvas.getByRole('button', { name: /Open Command Palette/ }));

    const dialog = body.getByRole('dialog', { name: 'Command palette' });
    await waitFor(() => expect(dialog).toBeVisible());

    const searchInput = body.getByRole('combobox', { name: 'Search commands' });
    await waitFor(() => expect(searchInput).toBeVisible());

    // Filter by typing
    await userEvent.type(searchInput, 'home');
    await waitFor(() => expect(body.getByRole('option', { name: /Home/ })).toBeVisible());

    // Close via Escape
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog).not.toBeVisible());
  },
};

export const Default: Story = { ...TestDefault, name: undefined, play: undefined };

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const UserIcon = () => (
  <svg viewBox="0 0 24 24" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const FileIcon = () => (
  <svg viewBox="0 0 24 24" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const FolderIcon = () => (
  <svg viewBox="0 0 24 24" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </svg>
);

const SaveIcon = () => (
  <svg viewBox="0 0 24 24" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

const BookIcon = () => (
  <svg viewBox="0 0 24 24" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const KeyboardIcon = () => (
  <svg viewBox="0 0 24 24" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <line x1="6" y1="10" x2="6" y2="10" />
    <line x1="10" y1="10" x2="10" y2="10" />
    <line x1="14" y1="10" x2="14" y2="10" />
    <line x1="18" y1="10" x2="18" y2="10" />
    <line x1="6" y1="14" x2="18" y2="14" />
  </svg>
);

const commandsWithIcons: Command[] = [
  {
    id: 'nav-home',
    label: 'Home',
    description: 'Go to the home page',
    group: 'Navigation',
    icon: <HomeIcon />,
    onSelect: () => alert('Navigate: Home'),
  },
  {
    id: 'nav-settings',
    label: 'Settings',
    description: 'Open application settings',
    group: 'Navigation',
    icon: <SettingsIcon />,
    onSelect: () => alert('Navigate: Settings'),
  },
  {
    id: 'nav-profile',
    label: 'Profile',
    description: 'View your profile',
    group: 'Navigation',
    icon: <UserIcon />,
    onSelect: () => alert('Navigate: Profile'),
  },
  {
    id: 'action-new-file',
    label: 'New File',
    description: 'Create a new file',
    group: 'Actions',
    icon: <FileIcon />,
    onSelect: () => alert('Action: New File'),
  },
  {
    id: 'action-new-folder',
    label: 'New Folder',
    description: 'Create a new folder',
    group: 'Actions',
    icon: <FolderIcon />,
    onSelect: () => alert('Action: New Folder'),
  },
  {
    id: 'action-save',
    label: 'Save',
    description: 'Save the current file',
    group: 'Actions',
    icon: <SaveIcon />,
    onSelect: () => alert('Action: Save'),
  },
  {
    id: 'help-docs',
    label: 'Documentation',
    description: 'Browse the documentation',
    group: 'Help',
    icon: <BookIcon />,
    onSelect: () => alert('Help: Documentation'),
  },
  {
    id: 'help-shortcuts',
    label: 'Keyboard Shortcuts',
    description: 'View all keyboard shortcuts',
    group: 'Help',
    icon: <KeyboardIcon />,
    onSelect: () => alert('Help: Keyboard Shortcuts'),
  },
];

export const WithIcons: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open Command Palette (⌘K)</Button>
        <CommandPalette
          open={open}
          commands={commandsWithIcons}
          onClose={() => setOpen(false)}
        />
      </>
    );
  },
};
