import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { accentVars } from './accent';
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
 * One colour re-colours everything that names the primary ramp: buttons, badges, callouts, focus rings.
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
