import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sidebar, SidebarItem, SidebarLabel } from './Sidebar';
import { Badge } from '../badge/Badge';

// ── Inline icons ──────────────────────────────────────────────────

const HomeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const InboxIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

const FolderIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </svg>
);

const UsersIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const HelpIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const ChartIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

// ── Page placeholder to show sidebar in context ───────────────────

const PageContent = ({ sidebarOpen }: { sidebarOpen?: boolean }) => (
  <div style={{
    marginLeft: sidebarOpen === false ? '3.5rem' : '15rem',
    transition: 'margin-left 150ms ease',
    padding: '2rem',
    minHeight: '100dvh',
    fontFamily: 'var(--ygg-font-sans)',
    color: 'var(--ygg-secondary-text-color, hsl(240 5% 65%))',
    fontSize: '0.875rem',
  }}>
    <p>Page content shifts with the sidebar.</p>
  </div>
);

// ── Meta ──────────────────────────────────────────────────────────

const meta: Meta<typeof Sidebar> = {
  title: 'Components/Sidebar',
  component: Sidebar,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof Sidebar>;

// ── Stories ───────────────────────────────────────────────────────

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Sidebar open={open} onOpenChange={setOpen}>
          <SidebarItem label="Dashboard" href="#" />
          <SidebarItem label="Inbox" href="#" />
          <SidebarItem label="Projects" href="#" />
          <SidebarItem label="Team" href="#" />
          <SidebarItem label="Settings" href="#" />
        </Sidebar>
        <PageContent sidebarOpen={open} />
      </>
    );
  },
};

export const WithActiveItem: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Sidebar open={open} onOpenChange={setOpen}>
          <SidebarItem label="Dashboard" href="#" />
          <SidebarItem label="Inbox" href="#" active />
          <SidebarItem label="Projects" href="#" />
          <SidebarItem label="Team" href="#" />
          <SidebarItem label="Settings" href="#" />
        </Sidebar>
        <PageContent sidebarOpen={open} />
      </>
    );
  },
};

export const WithIcons: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Sidebar open={open} onOpenChange={setOpen}>
          <SidebarItem label="Dashboard" href="#" prefix={<HomeIcon />} active />
          <SidebarItem label="Inbox" href="#" prefix={<InboxIcon />} />
          <SidebarItem label="Projects" href="#" prefix={<FolderIcon />} />
          <SidebarItem label="Analytics" href="#" prefix={<ChartIcon />} />
          <SidebarItem label="Team" href="#" prefix={<UsersIcon />} />
          <SidebarItem label="Settings" href="#" prefix={<SettingsIcon />} />
        </Sidebar>
        <PageContent sidebarOpen={open} />
      </>
    );
  },
};

export const WithSections: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Sidebar open={open} onOpenChange={setOpen}>
          <SidebarItem label="Dashboard" href="#" prefix={<HomeIcon />} active />
          <SidebarItem label="Inbox" href="#" prefix={<InboxIcon />} />
          <SidebarLabel>Projects</SidebarLabel>
          <SidebarItem label="Design System" href="#" prefix={<FolderIcon />} />
          <SidebarItem label="Marketing Site" href="#" prefix={<FolderIcon />} />
          <SidebarItem label="Mobile App" href="#" prefix={<FolderIcon />} />
          <SidebarLabel>Admin</SidebarLabel>
          <SidebarItem label="Team" href="#" prefix={<UsersIcon />} />
          <SidebarItem label="Settings" href="#" prefix={<SettingsIcon />} />
        </Sidebar>
        <PageContent sidebarOpen={open} />
      </>
    );
  },
};

export const WithBadges: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Sidebar open={open} onOpenChange={setOpen}>
          <SidebarItem label="Dashboard" href="#" prefix={<HomeIcon />} active />
          <SidebarItem
            label="Inbox"
            href="#"
            prefix={<InboxIcon />}
            suffix={<Badge variant="primary" pill>12</Badge>}
          />
          <SidebarItem
            label="Projects"
            href="#"
            prefix={<FolderIcon />}
            suffix={<Badge variant="neutral" pill>4</Badge>}
          />
          <SidebarItem label="Analytics" href="#" prefix={<ChartIcon />} />
          <SidebarItem label="Team" href="#" prefix={<UsersIcon />} />
          <SidebarItem label="Settings" href="#" prefix={<SettingsIcon />} />
        </Sidebar>
        <PageContent sidebarOpen={open} />
      </>
    );
  },
};

export const WithDisabled: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Sidebar open={open} onOpenChange={setOpen}>
          <SidebarItem label="Dashboard" href="#" prefix={<HomeIcon />} active />
          <SidebarItem label="Inbox" href="#" prefix={<InboxIcon />} />
          <SidebarItem label="Analytics" prefix={<ChartIcon />} disabled />
          <SidebarItem label="Team" href="#" prefix={<UsersIcon />} />
          <SidebarItem label="Settings" href="#" prefix={<SettingsIcon />} />
        </Sidebar>
        <PageContent sidebarOpen={open} />
      </>
    );
  },
};

export const WithHeaderAndFooter: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Sidebar
          open={open}
          onOpenChange={setOpen}
          header={
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <div style={{
                width: '1.75rem',
                height: '1.75rem',
                backgroundColor: 'var(--ygg-color-primary-600, hsl(200 98% 39%))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <span style={{
                fontWeight: 'var(--ygg-font-weight-semibold, 600)',
                fontSize: 'var(--ygg-font-size-small, 0.875rem)',
                color: 'var(--ygg-color-neutral-100, hsl(240 6% 90%))',
                whiteSpace: 'nowrap',
              }}>
                Acme Corp
              </span>
            </div>
          }
          footer={
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <div style={{
                width: '2rem',
                height: '2rem',
                borderRadius: '50%',
                backgroundColor: 'var(--ygg-color-neutral-700, hsl(240 5% 20%))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                fontWeight: '600',
                color: 'var(--ygg-color-neutral-200, hsl(240 5% 84%))',
                flexShrink: 0,
              }}>
                AJ
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 'var(--ygg-font-size-small, 0.875rem)', fontWeight: '600', color: 'var(--ygg-color-neutral-100, hsl(240 6% 90%))', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Alex Johnson
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--ygg-secondary-text-color, hsl(240 5% 65%))', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  alex@acme.com
                </div>
              </div>
            </div>
          }
        >
          <SidebarItem label="Dashboard" href="#" prefix={<HomeIcon />} active />
          <SidebarItem
            label="Inbox"
            href="#"
            prefix={<InboxIcon />}
            suffix={<Badge variant="primary" pill>5</Badge>}
          />
          <SidebarItem label="Analytics" href="#" prefix={<ChartIcon />} />
          <SidebarLabel>Projects</SidebarLabel>
          <SidebarItem label="Design System" href="#" prefix={<FolderIcon />} />
          <SidebarItem label="Marketing Site" href="#" prefix={<FolderIcon />} />
          <SidebarItem label="Team" href="#" prefix={<UsersIcon />} />
          <SidebarItem label="Settings" href="#" prefix={<SettingsIcon />} />
          <SidebarItem label="Help & Support" href="#" prefix={<HelpIcon />} />
        </Sidebar>
        <PageContent sidebarOpen={open} />
      </>
    );
  },
};

export const InitiallyClosed: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Sidebar open={open} onOpenChange={setOpen}>
          <SidebarItem label="Dashboard" href="#" prefix={<HomeIcon />} active />
          <SidebarItem label="Inbox" href="#" prefix={<InboxIcon />} />
          <SidebarItem label="Projects" href="#" prefix={<FolderIcon />} />
          <SidebarItem label="Team" href="#" prefix={<UsersIcon />} />
          <SidebarItem label="Settings" href="#" prefix={<SettingsIcon />} />
        </Sidebar>
        <PageContent sidebarOpen={open} />
      </>
    );
  },
};
