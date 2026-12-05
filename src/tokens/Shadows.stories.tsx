import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const textColor = 'var(--ygg-color-neutral-50, #f5f5f5)';
const mutedColor = 'var(--ygg-color-neutral-400, #777)';
const mono = 'var(--ygg-font-mono, monospace)';
const sans = 'var(--ygg-font-sans)';

const shadowTokens = [
  '--ygg-shadow-x-small',
  '--ygg-shadow-small',
  '--ygg-shadow-medium',
  '--ygg-shadow-large',
  '--ygg-shadow-x-large',
];

const meta: Meta = {
  title: 'Design Tokens/Shadows',
  parameters: { a11y: { disable: true } },
};
export default meta;

type Story = StoryObj;

export const Elevations: Story = {
  render: () => (
    <div>
      <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 24 }}>Elevation / Shadows</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32 }}>
        {shadowTokens.map((name) => (
          <div key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 120,
                height: 80,
                backgroundColor: 'var(--ygg-color-neutral-800, hsl(240 4% 16%))',
                borderRadius: 'var(--ygg-border-radius-medium, 0.25rem)',
                boxShadow: `var(${name})`,
              }}
            />
            <div style={{ fontFamily: mono, fontSize: 11, color: mutedColor }}>
              {name.replace('--ygg-shadow-', '')}
            </div>
          </div>
        ))}
      </div>
    </div>
  ),
};
