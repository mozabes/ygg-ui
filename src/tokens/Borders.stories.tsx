import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const textColor = 'var(--ygg-color-neutral-50, #f5f5f5)';
const mutedColor = 'var(--ygg-color-neutral-400, #777)';
const mono = 'var(--ygg-font-mono, monospace)';
const sans = 'var(--ygg-font-sans)';

const radiusTokens = [
  { name: '--ygg-border-radius-small', value: '0.375rem' },
  { name: '--ygg-border-radius-medium', value: '0.5rem' },
  { name: '--ygg-border-radius-large', value: '0.75rem' },
  { name: '--ygg-border-radius-x-large', value: '1.25rem' },
  { name: '--ygg-border-radius-circle', value: '50%' },
  { name: '--ygg-border-radius-pill', value: '9999px' },
];

const meta: Meta = {
  title: 'Design Tokens/Borders',
  parameters: { a11y: { disable: true } },
};
export default meta;

type Story = StoryObj;

export const BorderRadius: Story = {
  render: () => (
    <div>
      <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 24 }}>Border Radius</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
        {radiusTokens.map(({ name, value }) => {
          const isCircle = value === '50%';
          return (
            <div key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: isCircle ? 64 : 96,
                  height: 64,
                  backgroundColor: 'var(--ygg-color-primary-600, hsl(221 83% 53%))',
                  borderRadius: `var(${name})`,
                }}
              />
              <div style={{ fontFamily: mono, fontSize: 11, color: mutedColor, textAlign: 'center' }}>
                {name.replace('--ygg-border-radius-', '')}
              </div>
              <div style={{ fontFamily: mono, fontSize: 10, color: mutedColor }}>{value}</div>
            </div>
          );
        })}
      </div>
    </div>
  ),
};
