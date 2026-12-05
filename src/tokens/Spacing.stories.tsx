import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const textColor = 'var(--ygg-color-neutral-50, #f5f5f5)';
const mutedColor = 'var(--ygg-color-neutral-400, #777)';
const mono = 'var(--ygg-font-mono, monospace)';
const sans = 'var(--ygg-font-sans)';

const spacingTokens = [
  { name: '--ygg-spacing-3x-small', value: '0.125rem' },
  { name: '--ygg-spacing-2x-small', value: '0.25rem' },
  { name: '--ygg-spacing-x-small', value: '0.5rem' },
  { name: '--ygg-spacing-small', value: '0.75rem' },
  { name: '--ygg-spacing-medium', value: '1rem' },
  { name: '--ygg-spacing-large', value: '1.25rem' },
  { name: '--ygg-spacing-x-large', value: '1.75rem' },
  { name: '--ygg-spacing-2x-large', value: '2.25rem' },
  { name: '--ygg-spacing-3x-large', value: '3rem' },
  { name: '--ygg-spacing-4x-large', value: '4.5rem' },
];

const meta: Meta = {
  title: 'Design Tokens/Spacing',
  parameters: { a11y: { disable: true } },
};
export default meta;

type Story = StoryObj;

export const Scale: Story = {
  render: () => (
    <div>
      <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 24 }}>Spacing Scale</h2>
      {spacingTokens.map(({ name, value }) => (
        <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
          <div style={{ fontFamily: mono, fontSize: 11, color: mutedColor, width: 240, flexShrink: 0 }}>
            {name}
          </div>
          <div style={{ fontFamily: mono, fontSize: 11, color: mutedColor, width: 60, flexShrink: 0 }}>
            {value}
          </div>
          <div
            style={{
              width: `var(${name})`,
              height: 20,
              backgroundColor: 'var(--ygg-color-primary-500, hsl(217 91% 60%))',
              borderRadius: 3,
              flexShrink: 0,
            }}
          />
        </div>
      ))}
    </div>
  ),
};
