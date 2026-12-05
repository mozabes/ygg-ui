import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const textColor = 'var(--ygg-color-neutral-50, #f5f5f5)';
const mutedColor = 'var(--ygg-color-neutral-400, #777)';
const mono = 'var(--ygg-font-mono, monospace)';
const sans = 'var(--ygg-font-sans)';

const zIndexTokens = [
  { name: '--ygg-z-index-drawer', value: '700', color: 'var(--ygg-color-violet-600)' },
  { name: '--ygg-z-index-dialog', value: '800', color: 'var(--ygg-color-blue-600)' },
  { name: '--ygg-z-index-dropdown', value: '900', color: 'var(--ygg-color-cyan-600)' },
  { name: '--ygg-z-index-toast', value: '950', color: 'var(--ygg-color-amber-600)' },
  { name: '--ygg-z-index-tooltip', value: '1000', color: 'var(--ygg-color-rose-600)' },
];

const meta: Meta = {
  title: 'Design Tokens/Z-Index',
  parameters: { a11y: { disable: true } },
};
export default meta;

type Story = StoryObj;

export const Layers: Story = {
  render: () => (
    <div>
      <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 24 }}>Z-Index Layers</h2>
      <div style={{ position: 'relative', height: 280, marginLeft: 260 }}>
        {zIndexTokens.map(({ name, value, color }, i) => (
          <div
            key={name}
            style={{
              position: 'absolute',
              top: i * 44,
              left: i * 20,
              width: 200,
              height: 56,
              backgroundColor: color,
              borderRadius: 'var(--ygg-border-radius-medium)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: mono,
              fontSize: 12,
              color: 'white',
              boxShadow: 'var(--ygg-shadow-medium)',
              zIndex: Number(value),
            }}
          >
            {name.replace('--ygg-z-index-', '')} ({value})
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {zIndexTokens.map(({ name, value }) => (
          <div key={name} style={{ display: 'flex', gap: 16 }}>
            <div style={{ fontFamily: mono, fontSize: 11, color: mutedColor, width: 240 }}>{name}</div>
            <div style={{ fontFamily: mono, fontSize: 11, color: textColor }}>{value}</div>
          </div>
        ))}
      </div>
    </div>
  ),
};
