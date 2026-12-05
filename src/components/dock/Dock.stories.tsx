import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';
import { FolderIcon, HomeIcon, SearchIcon, SettingsIcon } from '../icon/Icon';
import { Dock } from './Dock';

const meta: Meta<typeof Dock> = {
  title: 'Components/Dock',
  component: Dock,
};
export default meta;
type Story = StoryObj<typeof Dock>;

const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export const Default: Story = {
  args: {
    items: [
      { key: 'home', label: 'Home', active: true, icon: <Glyph d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /> },
      { key: 'search', label: 'Search', icon: <Glyph d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.35-4.35" /> },
      { key: 'files', label: 'Files', icon: <Glyph d="M4 4h6l2 2h8v12H4z" /> },
      { key: 'settings', label: 'Settings', icon: <Glyph d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /> },
    ],
  },
};

/** Items with `href` render as links through the LinkProvider; `isActive` lights up the current one. */
export const Links: Story = {
  render: () => (
    <FakeRouter initial="/files">
      <div style={{ display: 'grid', gap: 'var(--ygg-spacing-medium)', justifyItems: 'start', fontSize: 'var(--ygg-font-size-large)' }}>
        <Dock
          aria-label="Apps"
          items={[
            { key: 'home', label: 'Home', href: '/', end: true, icon: <HomeIcon /> },
            { key: 'search', label: 'Search', href: '/search', icon: <SearchIcon /> },
            { key: 'files', label: 'Files', href: '/files', icon: <FolderIcon /> },
            { key: 'settings', label: 'Settings', href: '/settings', icon: <SettingsIcon /> },
          ]}
        />
        <CurrentPath />
      </div>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Files' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('link', { name: 'Search' }));
    await expect(canvas.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page');
  },
};
