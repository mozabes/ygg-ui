import type { CSSProperties } from 'react';
import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../components/button/Button';
import { Card } from '../components/card/Card';
import { Input } from '../components/input/Input';
import { Stack } from '../components/stack/Stack';
import { Tabs } from '../components/tabs/Tabs';
import { Badge } from '../components/badge/Badge';

/**
 * An app themes ygg-ui with one stylesheet of `--ygg-*` overrides. This story applies such a
 * block to a subtree (an app would put it on `:root`): palette, chrome, radii, and the
 * component tokens that let a theme use gradients and glows.
 */
const party = {
  '--ygg-color-primary-500': '#ff3ea5',
  '--ygg-color-primary-400': '#ff6dbb',
  '--ygg-color-primary-600': '#e0218a',
  '--ygg-body-background-color': '#120e1e',
  '--ygg-panel-background-color': '#1e1830',
  '--ygg-panel-border-color': '#453a63',
  '--ygg-input-background-color': '#120e1e',
  '--ygg-border-radius-large': '22px',
  '--ygg-button-font-weight': '800',
  '--ygg-button-primary-background': 'linear-gradient(135deg, #ffc93c, #ff3ea5)',
  '--ygg-button-primary-background-hover': 'linear-gradient(135deg, #ffd463, #ff5cb3)',
  '--ygg-button-primary-background-active': 'linear-gradient(135deg, #f0b81f, #e8288f)',
  '--ygg-button-primary-color': '#241a02',
  '--ygg-button-primary-shadow': '0 8px 20px rgba(255, 62, 165, 0.25)',
  '--ygg-card-shadow': '0 12px 32px rgba(0, 0, 0, 0.5)',
  '--ygg-card-body-padding': '24px',
  '--ygg-tabs-active-color': '#ffc93c',
  '--ygg-tabs-pill-background': '#120e1e',
  '--ygg-tabs-pill-active-background': '#2a2242',
  background: '#120e1e',
  padding: '2rem',
} as CSSProperties;

const meta: Meta = { title: 'Foundations/Theming' };
export default meta;

export const OneStylesheet: StoryObj = {
  render: () => (
    <div className="ygg-theme-dark" style={party} data-testid="themed">
      <Card style={{ maxWidth: '22rem' }}>
        <Stack gap="medium">
          <Tabs variant="pill" fill tabs={[{ value: 'new', label: 'New Game' }, { value: 'join', label: 'Join Game' }]} />
          <Input size="large" placeholder="Your name" aria-label="Your name" />
          <Button dashed>+ Add another</Button>
          <Button variant="primary" size="large" block>Create Lobby</Button>
          <Stack direction="row" gap="small" align="center">
            <Badge variant="primary">tint follows the palette</Badge>
          </Stack>
        </Stack>
      </Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Create Lobby' });
    const css = getComputedStyle(button);
    expect(css.backgroundImage).toContain('linear-gradient');
    expect(css.fontWeight).toBe('800');
    expect(css.boxShadow).toContain('rgba(255, 62, 165');
    expect(getComputedStyle(canvas.getByRole('tab', { selected: true })).color).toBe('rgb(255, 201, 60)');
  },
};
