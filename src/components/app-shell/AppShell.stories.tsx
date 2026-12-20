import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CurrentPath, FakeRouter, usePathname } from '../../stories/fakeRouter';
import { Avatar } from '../avatar/Avatar';
import { Button } from '../button/Button';
import { CalendarIcon, ChatIcon, HomeIcon, PlusIcon, StarIcon, UsersIcon } from '../icon/Icon';
import { PageHeader } from '../page-header/PageHeader';
import { Tabs } from '../tabs/Tabs';
import { ToggleGroup } from '../toggle-group/ToggleGroup';
import type { NavItem } from '../tab-bar/TabBar';
import { AppShell } from './AppShell';
import { Sidebar, SidebarItem, SidebarLabel } from '../sidebar/Sidebar';
import { Heading, Text } from '../typography/Typography';

const meta: Meta<typeof AppShell> = { title: 'Components/AppShell', component: AppShell, parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj<typeof AppShell>;

export const Default: Story = {
  render: () => (
    <AppShell
      header={<strong style={{ fontFamily: 'var(--ygg-font-sans)' }}>Yggdrasil</strong>}
      sidebar={
        <Sidebar>
          <SidebarLabel>Overview</SidebarLabel>
          <SidebarItem label="Today" prefix="☀️" active href="#" />
          <SidebarItem label="Health" prefix="🫀" href="#" />
          <SidebarLabel>Life</SidebarLabel>
          <SidebarItem label="Todos" prefix="✅" href="#" />
          <SidebarItem label="Recipes" prefix="🍲" href="#" />
        </Sidebar>
      }
      footer="© Yggdrasil"
    >
      <Heading level={1}>Today</Heading>
      <Text tone="muted">Resize the window below 48rem to see the sidebar become a drawer.</Text>
    </AppShell>
  ),
};

const appNav: NavItem[] = [
  { href: '/', end: true, label: 'Home', icon: <HomeIcon /> },
  { href: '/schedule', label: 'Schedule', icon: <CalendarIcon /> },
  { href: '/board', label: 'Board', icon: <ChatIcon /> },
  { href: '/team', label: 'Team', icon: <UsersIcon /> },
];

function TeamScreen() {
  const path = usePathname();
  if (!path.startsWith('/team')) {
    return (
      <>
        <PageHeader title={appNav.find((n) => n.href === path)?.label ?? 'Home'} subtitle={<CurrentPath />} />
        <Text tone="muted">Resize below 48rem: the rail becomes a bottom tab bar.</Text>
      </>
    );
  }
  return (
    <>
      <PageHeader
        back={{ href: '/', label: 'Home' }}
        title="Team"
        subtitle="Spring 2027 · U7"
        actions={
          <Button variant="primary" prefix={<PlusIcon />}>
            Add player
          </Button>
        }
      />
      <Tabs
        variant="pill"
        label="Team views"
        tabs={[
          { value: 'roster', label: 'Roster', href: '/team', end: true },
          { value: 'people', label: 'People', href: '/team/people' },
          { value: 'stats', label: 'Stats', href: '/team/stats' },
        ]}
      >
        {(v) => <CurrentPath key={v} />}
      </Tabs>
      <Text>Saturday's game</Text>
      <ToggleGroup
        fill
        size="large"
        aria-label="RSVP"
        defaultValue="yes"
        options={[
          { value: 'yes', label: 'Going', tone: 'success' },
          { value: 'maybe', label: 'Maybe', tone: 'warning' },
          { value: 'no', label: 'Can’t go', tone: 'danger' },
        ]}
      />
    </>
  );
}

/**
 * App-style navigation from one `nav` list: a NavRail on wide screens, a TabBar on narrow ones.
 * Links go through the LinkProvider (here an in-memory router).
 */
export const AppNav: Story = {
  render: () => (
    <FakeRouter initial="/team">
      <AppShell
        header={
          <>
            <strong style={{ flex: 1 }}>Huddle</strong>
            <Avatar size="small" initials="MO" label="Account" />
          </>
        }
        nav={appNav}
        navLabel="Team sections"
        navHeader={<StarIcon size="1.5rem" label="Huddle" />}
      >
        <TeamScreen />
      </AppShell>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Team sections' });
    await expect(within(nav).getByRole('link', { name: 'Team' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('link', { name: 'People' }));
    await expect(canvas.getByRole('link', { name: 'People' })).toHaveAttribute('aria-current', 'page');
  },
};

/** Both: Sidebar on wide screens, bottom tabs (instead of a drawer) on narrow ones. */
export const SidebarAndNav: Story = {
  render: () => (
    <FakeRouter initial="/schedule">
      <AppShell
        header={<strong>Yggdrasil</strong>}
        nav={appNav}
        sidebar={
          <Sidebar>
            {appNav.map((n) => (
              <SidebarItem key={n.href} label={n.label} prefix={n.icon} href={n.href} end={n.end} />
            ))}
          </Sidebar>
        }
      >
        <Heading level={1}>Sidebar + tabs</Heading>
        <CurrentPath />
      </AppShell>
    </FakeRouter>
  ),
};

/** In the phone drawer a Sidebar is open, with no fold button: folding it there left an icon rail in a wide drawer. */
export const TestSidebarInDrawer: Story = {
  name: 'Test: Sidebar in the drawer',
  render: () => (
    <AppShell breakpoint="9999px" header="Yggdrasil" sidebar={<Sidebar defaultOpen={false}><SidebarItem label="Today" href="#" /></Sidebar>}>
      <Heading level={1}>Today</Heading>
    </AppShell>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open navigation' }));
    const drawer = within(canvas.getByRole('dialog'));
    await waitFor(() => expect(drawer.getByText('Today')).toBeVisible());
    expect(drawer.queryByRole('button', { name: /sidebar/ })).toBeNull();
  },
};
