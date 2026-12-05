import type { ReactNode } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';
import { Badge } from '../badge/Badge';
import { CalendarIcon, ChatIcon, HomeIcon, UsersIcon, SettingsIcon } from '../icon/Icon';
import { TabBar, type NavItem } from './TabBar';

const meta: Meta<typeof TabBar> = {
  title: 'Components/TabBar',
  component: TabBar,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof TabBar>;

const items: NavItem[] = [
  { href: '/', end: true, label: 'Home', icon: <HomeIcon /> },
  { href: '/schedule', label: 'Schedule', icon: <CalendarIcon /> },
  { href: '/board', label: 'Board', icon: <ChatIcon />, badge: <Badge variant="danger">3</Badge> },
  { href: '/team', label: 'Team', icon: <UsersIcon /> },
  { href: '/settings', label: 'Settings', icon: <SettingsIcon /> },
];

/** A phone-sized frame with the bar stuck to its bottom. */
const Phone = ({ children }: { children: ReactNode }) => (
  <div style={{ width: 390, height: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', overflow: 'auto', border: '1px solid var(--ygg-panel-border-color)' }}>
    <div style={{ flex: 1, padding: 'var(--ygg-spacing-medium)' }}>
      <CurrentPath />
    </div>
    {children}
  </div>
);

export const Routed: Story = {
  render: () => (
    <FakeRouter initial="/schedule">
      <Phone>
        <TabBar items={items} />
      </Phone>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Schedule' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('link', { name: /Team/ }));
    await expect(canvas.getByRole('link', { name: /Team/ })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('link', { name: 'Schedule' })).not.toHaveAttribute('aria-current');
  },
};

export const ButtonsAndIconsOnly: Story = {
  render: function Render() {
    return (
      <Phone>
        <TabBar
          hideLabels
          items={items.map(({ href, ...item }, i) => ({ ...item, active: i === 0, onClick: () => console.log(href) }))}
        />
      </Phone>
    );
  },
};
