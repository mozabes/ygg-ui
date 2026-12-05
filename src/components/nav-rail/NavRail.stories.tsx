import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';
import { Avatar } from '../avatar/Avatar';
import { CalendarIcon, ChatIcon, HomeIcon, StarIcon, UsersIcon } from '../icon/Icon';
import type { NavItem } from '../tab-bar/TabBar';
import { NavRail } from './NavRail';

const meta: Meta<typeof NavRail> = {
  title: 'Components/NavRail',
  component: NavRail,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof NavRail>;

const items: NavItem[] = [
  { href: '/', end: true, label: 'Home', icon: <HomeIcon /> },
  { href: '/schedule', label: 'Schedule', icon: <CalendarIcon /> },
  { href: '/board', label: 'Board', icon: <ChatIcon /> },
  { href: '/team', label: 'Team', icon: <UsersIcon /> },
];

export const Routed: Story = {
  render: () => (
    <FakeRouter initial="/team/roster">
      <div style={{ display: 'flex' }}>
        <NavRail
          items={items}
          header={<StarIcon size="1.75rem" label="App" />}
          footer={<Avatar size="small" initials="MO" label="Account" />}
        />
        <div style={{ padding: 'var(--ygg-spacing-large)' }}>
          <CurrentPath />
        </div>
      </div>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // `/team` is a prefix of `/team/roster`; Home uses `end`, so it stays off.
    await expect(canvas.getByRole('link', { name: 'Team' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    await userEvent.click(canvas.getByRole('link', { name: 'Home' }));
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  },
};
