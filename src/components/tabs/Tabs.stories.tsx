import React, { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tabs } from './Tabs';
import { Button } from '../button/Button';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';

const meta: Meta<typeof Tabs> = {
  title: 'Components/Tabs',
  component: Tabs,
};

export default meta;
type Story = StoryObj<typeof Tabs>;

export const Default: Story = {
  args: {
    tabs: [
      { value: 'general', label: 'General' },
      { value: 'advanced', label: 'Advanced' },
      { value: 'about', label: 'About' },
    ],
    children: (value: string) => (
      <div style={{ color: 'var(--ygg-text-muted)' }}>
        Content for: {value}
      </div>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const generalTab = canvas.getByRole('tab', { name: 'General' });
    const advancedTab = canvas.getByRole('tab', { name: 'Advanced' });

    // First tab is selected by default
    expect(generalTab).toHaveAttribute('aria-selected', 'true');
    expect(advancedTab).toHaveAttribute('aria-selected', 'false');

    // Click Advanced tab
    await userEvent.click(advancedTab);
    expect(advancedTab).toHaveAttribute('aria-selected', 'true');
    expect(generalTab).toHaveAttribute('aria-selected', 'false');

    // Panel content updates
    expect(canvas.getByRole('tabpanel')).toHaveTextContent('Content for: advanced');
  },
};

export const WithDisabled: Story = {
  args: {
    tabs: [
      { value: 'tab1', label: 'Active' },
      { value: 'tab2', label: 'Disabled', disabled: true },
      { value: 'tab3', label: 'Another' },
    ],
    children: (value: string) => (
      <div style={{ color: 'var(--ygg-text-muted)' }}>
        Selected: {value}
      </div>
    ),
  },
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState('profile');
    return (
      <Tabs
        tabs={[
          { value: 'profile', label: 'Profile' },
          { value: 'settings', label: 'Settings' },
          { value: 'billing', label: 'Billing' },
        ]}
        value={value}
        onChange={setValue}
      >
        {(v) => (
          <div style={{ color: 'var(--ygg-text-muted)' }}>
            {v === 'profile' && 'Your profile information.'}
            {v === 'settings' && 'Application settings.'}
            {v === 'billing' && 'Billing and payment details.'}
          </div>
        )}
      </Tabs>
    );
  },
};

/** Dense tab row with trailing actions, filling its container: the editor-panel layout. */
export const ToolPanel: Story = {
  render: () => (
    <div style={{ height: '16rem', border: '1px solid var(--ygg-panel-border-color)', borderRadius: '0.5rem', overflow: 'hidden' }}>
      <Tabs
        size="small"
        stretch
        tabs={[
          { value: 'warp', label: 'warp' },
          { value: 'comp', label: 'comp' },
        ]}
        actions={
          <>
            <Button size="small" variant="neutral">revert</Button>
            <Button size="small" variant="primary">save</Button>
          </>
        }
      >
        {(v) => <pre style={{ margin: 0, padding: '0.75rem', overflow: 'auto', flex: 1, fontFamily: 'var(--ygg-font-mono)' }}>{`// ${v} source`}</pre>}
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('button', { name: 'save' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('tab', { name: 'comp' }));
    expect(canvas.getByRole('tabpanel')).toHaveTextContent('// comp source');
  },
};

/**
 * Route navigation: tabs with `href` render as links in a `<nav>` (through the LinkProvider's
 * component) and the current one gets `aria-current="page"`. The URL is the state.
 */
export const Links: Story = {
  render: () => (
    <FakeRouter initial="/team">
      <Tabs
        variant="pill"
        label="Team sections"
        tabs={[
          { value: 'roster', label: 'Roster', href: '/team', end: true },
          { value: 'people', label: 'People', href: '/team/people' },
          { value: 'stats', label: 'Stats', href: '/team/stats' },
          { value: 'settings', label: 'Settings', href: '/team/settings', disabled: true },
        ]}
      >
        {(v) => (
          <>
            <p>{v} panel</p>
            <CurrentPath />
          </>
        )}
      </Tabs>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Team sections' });
    await expect(within(nav).getByRole('link', { name: 'Roster' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(within(nav).getByRole('link', { name: 'Stats' }));
    await expect(within(nav).getByRole('link', { name: 'Stats' })).toHaveAttribute('aria-current', 'page');
    await expect(within(nav).getByRole('link', { name: 'Roster' })).not.toHaveAttribute('aria-current');
    await expect(canvas.getByText('stats panel')).toBeInTheDocument();
  },
};

export const LinksLine: Story = {
  render: () => (
    <FakeRouter initial="/inbox">
      <Tabs
        label="Mail"
        fill
        tabs={[
          { value: 'inbox', label: 'Inbox', href: '/inbox' },
          { value: 'sent', label: 'Sent', href: '/sent' },
          { value: 'drafts', label: 'Drafts', href: '/drafts' },
        ]}
      />
    </FakeRouter>
  ),
};

export const TestParts: Story = {
  name: 'Test: Parts',
  args: {
    tabs: [
      { value: 'one', label: 'One', content: 'First' },
      { value: 'two', label: 'Two' },
    ],
    actions: <Button size="small">Act</Button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const part = (name: string) => canvasElement.querySelector(`[data-slot="${name}"]`);
    await expect(part('tabs')).toContainElement(canvas.getByRole('tablist'));
    await expect(part('tabs-bar')).toContainElement(canvas.getByRole('tablist'));
    await expect(part('tabs-list')).toBe(canvas.getByRole('tablist'));
    await expect(canvas.getByRole('tab', { name: 'One' })).toHaveAttribute('data-slot', 'tabs-tab');
    await expect(part('tabs-actions')).toHaveTextContent('Act');
    await expect(part('tabs-panel')).toBe(canvas.getByRole('tabpanel'));
  },
};

export const TestLinkParts: Story = {
  name: 'Test: Link parts',
  args: {
    tabs: [
      { value: 'one', label: 'One', href: '#one', active: true, content: 'First' },
      { value: 'two', label: 'Two', href: '#two', disabled: true },
    ],
    actions: 'Act',
  },
  play: async ({ canvasElement }) => {
    const names = [...canvasElement.querySelectorAll('[data-slot]')].map((el) => el.getAttribute('data-slot'));
    await expect(names).toEqual(['tabs', 'tabs-bar', 'tabs-list', 'tabs-tab', 'tabs-tab', 'tabs-actions', 'tabs-panel']);
  },
};

export const TestSidewaysOnly: Story = {
  name: 'Test: A row too long for its space scrolls sideways only',
  render: () => (
    <div style={{ width: '10rem' }}>
      <Tabs tabs={['Model', 'Cut list', 'Sheets', 'Steps'].map((t) => ({ value: t, label: t }))} />
    </div>
  ),
  play: async ({ canvas }) => {
    const row = canvas.getByRole('tablist');
    await expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    await expect(row.scrollHeight).toBe(row.clientHeight);
    await expect(getComputedStyle(row).overflowY).toBe('hidden');
  },
};

export const TestCurrentInView: Story = {
  name: 'Test: Current tab in view',
  render: () => (
    <div style={{ width: 280 }}>
      <Tabs label="Weeks" defaultValue="w9" tabs={Array.from({ length: 12 }, (_, i) => ({ value: `w${i}`, label: `Week ${i}`, content: `Week ${i}` }))} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole('tablist').getBoundingClientRect();
    const tab = canvas.getByRole('tab', { selected: true }).getBoundingClientRect();
    expect(tab.left).toBeGreaterThanOrEqual(row.left);
    expect(tab.right).toBeLessThanOrEqual(row.right);
  },
};
