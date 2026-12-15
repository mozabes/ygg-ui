import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { tokenContrast } from '../stories/contrast';
import { accentVars } from './accent';
import { defineTheme } from './defineTheme';
import { Badge } from '../components/badge/Badge';
import { Button } from '../components/button/Button';
import { Callout } from '../components/callout/Callout';

const meta: Meta = { title: 'Foundations/Theming: one accent' };
export default meta;
type Story = StoryObj;

function Sample({ accent, id }: { accent: string; id: string }) {
  return (
    <div data-testid={id} className="ygg-accent" style={{ ...accentVars(accent), display: 'grid', gap: 12, padding: 16, background: 'var(--ygg-body-background-color)', border: '1px solid var(--ygg-panel-border-color)', borderRadius: 8 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Button variant="primary">Primary</Button>
        <Badge data-part="badge">Badge</Badge>
        <code style={{ color: 'var(--ygg-text-muted)' }}>accentVars('{accent}')</code>
      </div>
      <Callout variant="primary" title="A tinted callout">Its tint, border and text come from the same ramp.</Callout>
    </div>
  );
}

/**
 * One colour re-colours everything that names the primary ramp: buttons, badges, callouts, focused borders.
 * `accentVars()` builds the whole 50–950 ramp from it, so nothing keeps the old hue. The same in
 * plain CSS (no JavaScript):
 *
 * ```css
 * :root { --accent: #e8452c; }
 * :root {
 *   --ygg-color-primary-500: var(--accent);
 *   --ygg-color-primary-600: color-mix(in oklch, var(--accent) 84%, black);
 *   --ygg-color-primary-700: color-mix(in oklch, var(--accent) 66%, black);
 *   (and the other steps: see accent.ts for the percentages)
 * }
 * ```
 */
export const OneAccent: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, width: 520 }}>
      <Sample accent="#e8452c" id="red" />
      <Sample accent="#2f9e63" id="green" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const paint = (id: string, selector: string, prop: 'backgroundColor' | 'borderColor' | 'color') =>
      getComputedStyle(canvas.getByTestId(id).querySelector(selector) as Element)[prop];
    // The button, the badge and the callout all change with the accent.
    for (const [selector, prop] of [['button', 'backgroundColor'], ['[data-part="badge"]', 'backgroundColor']] as const) {
      expect(paint('red', selector, prop)).not.toBe(paint('green', selector, prop));
    }
    const callout = (id: string) => getComputedStyle(canvas.getByTestId(id).querySelector('div > div:last-child') as Element);
    expect(callout('red').backgroundColor).not.toBe(callout('green').backgroundColor);
    expect(getComputedStyle(canvas.getByTestId('red')).getPropertyValue('--ygg-color-primary-500').trim()).toBe('#e8452c');
  },
};

const HARD = ['#e8452c', '#ffc53d', '#22c55e', '#0ea5e9', '#4f46e5', '#1e3a8a', '#ffffff', '#000000', '#808080', '#ff00ff', 'rebeccapurple'];

/** Yellow, navy, white: whatever the accent, labels, links and tinted text stay readable in both themes. */
export const AnyAccent: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      {(['dark', 'light'] as const).map((theme) => (
        <div key={theme} className={`ygg-theme-${theme}`} style={{ display: 'grid', gap: 12, padding: 20, background: 'var(--ygg-body-background-color)' }}>
          {HARD.map((accent) => (
            <div key={accent} data-accent={`${theme} ${accent}`} className="ygg-accent" style={{ ...accentVars(accent), display: 'flex', gap: 12, alignItems: 'center' }}>
              <Button variant="primary" size="small">Save</Button>
              <Badge>{accent}</Badge>
              <a href="#link" style={{ color: 'var(--ygg-text-accent)' }}>Link</a>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const weak: string[] = [];
    for (const el of canvasElement.querySelectorAll<HTMLElement>('[data-accent]')) {
      for (const [a, b, needs] of [
        ['fill-primary', 'fill-primary-label', 4.5],
        ['fill-primary-hover', 'fill-primary-label', 4.5],
        ['fill-primary-active', 'fill-primary-label', 4.5],
        ['tint-primary-background', 'tint-primary-foreground', 4.5],
        ['body-background-color', 'text-accent', 4.5],
        ['body-background-color', 'input-border-color-focus', 3],
      ] as const) {
        const ratio = tokenContrast(el, a, b);
        if (ratio < needs) weak.push(`${el.dataset.accent}: ${b} on ${a} ${ratio.toFixed(2)}`);
      }
    }
    expect(weak).toEqual([]);
  },
};

const club = defineTheme({
  accent: '#b4532a',
  radius: '14px',
  density: 1.1,
  light: { background: '#fbf6ee', panel: '#ffffff', text: '#2b1f17' },
  dark: { background: '#17110d', panel: '#221a15', text: '#f2e8df' },
  tokens: { 'card-shadow': 'none' },
});

/** `defineTheme()` writes both modes from a few choices. `<ThemeStyle theme={theme} />` applies it to the page; here each half takes its variables. */
export const DefineTheme: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      {(['dark', 'light'] as const).map((mode) => (
        <div key={mode} data-testid={mode} className={`ygg-theme-${mode} ygg-accent`} style={{ ...club[mode], '--ygg-input-border-radius-medium': 'var(--ygg-border-radius-medium)', colorScheme: mode, display: 'grid', gap: 20, padding: 28, background: 'var(--ygg-body-background-color)', color: 'var(--ygg-body-color)' } as React.CSSProperties}>
          <Callout variant="primary" title="Season starts Saturday">Kick-off is at ten.</Callout>
          <p style={{ margin: 0, color: 'var(--ygg-text-faint)' }}>Faint text, mixed from the body colour.</p>
          <Button variant="primary">Join the club</Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const mode of ['dark', 'light']) {
      const el = canvas.getByTestId(mode);
      expect(tokenContrast(el, 'body-background-color', 'body-color')).toBeGreaterThan(7);
      expect(getComputedStyle(el.querySelector('button')!).borderRadius).toBe('14px');
      expect(el.querySelector('button')!.getBoundingClientRect().height).toBeCloseTo(44, 0);
    }
    // Both modes and the system setting, from one call.
    expect(club.css.match(/--ygg-body-background-color: #fbf6ee/g)).toHaveLength(2);
    expect(club.css.match(/--ygg-body-background-color: #17110d/g)).toHaveLength(1);
  },
};

/** The ramp itself, light to dark, for a few accents. */
export const Ramps: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {['#e8452c', '#2f9e63', '#3b6ff5', '#c98a00'].map((accent) => (
        <div key={accent} className="ygg-accent" style={{ ...accentVars(accent), display: 'flex' }}>
          {['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'].map((s) => (
            <div key={s} style={{ width: 46, height: 40, background: `var(--ygg-color-primary-${s})`, fontSize: 10, color: Number(s) <= 500 ? '#000' : '#fff', display: 'grid', placeItems: 'end start', padding: 3 }}>{s}</div>
          ))}
        </div>
      ))}
    </div>
  ),
};
