import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const textColor = 'var(--ygg-color-neutral-50, #f5f5f5)';
const mutedColor = 'var(--ygg-color-neutral-400, #777)';
const mono = 'var(--ygg-font-mono, monospace)';
const sans = 'var(--ygg-font-sans)';

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 24,
  marginBottom: 16,
};

const varLabel: React.CSSProperties = {
  fontFamily: mono,
  fontSize: 11,
  color: mutedColor,
  width: 240,
  flexShrink: 0,
};

const meta: Meta = {
  title: 'Design Tokens/Typography',
  parameters: { a11y: { disable: true } },
};
export default meta;

type Story = StoryObj;

const fontFamilies = [
  { name: '--ygg-font-sans', label: 'Sans' },
  { name: '--ygg-font-serif', label: 'Serif' },
  { name: '--ygg-font-mono', label: 'Mono' },
];

const fontSizes = [
  '--ygg-font-size-2x-small',
  '--ygg-font-size-x-small',
  '--ygg-font-size-small',
  '--ygg-font-size-medium',
  '--ygg-font-size-large',
  '--ygg-font-size-x-large',
  '--ygg-font-size-2x-large',
  '--ygg-font-size-3x-large',
  '--ygg-font-size-4x-large',
];

const fontWeights = [
  { name: '--ygg-font-weight-light', value: '300' },
  { name: '--ygg-font-weight-normal', value: '400' },
  { name: '--ygg-font-weight-semibold', value: '600' },
  { name: '--ygg-font-weight-bold', value: '700' },
];

const letterSpacings = [
  '--ygg-letter-spacing-denser',
  '--ygg-letter-spacing-dense',
  '--ygg-letter-spacing-normal',
  '--ygg-letter-spacing-loose',
  '--ygg-letter-spacing-looser',
];

const lineHeights = [
  '--ygg-line-height-denser',
  '--ygg-line-height-dense',
  '--ygg-line-height-normal',
  '--ygg-line-height-loose',
  '--ygg-line-height-looser',
];

export const FontFamilies: Story = {
  render: () => (
    <div>
      <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 24 }}>Font Families</h2>
      {fontFamilies.map(({ name, label }) => (
        <div key={name} style={rowStyle}>
          <div style={varLabel}>{name}</div>
          <div style={{ fontFamily: `var(${name})`, fontSize: 18, color: textColor }}>
            {label} — The quick brown fox jumps over the lazy dog
          </div>
        </div>
      ))}
    </div>
  ),
};

export const FontSizes: Story = {
  render: () => (
    <div>
      <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 24 }}>Font Sizes</h2>
      {fontSizes.map((name) => (
        <div key={name} style={rowStyle}>
          <div style={varLabel}>{name}</div>
          <div style={{ fontFamily: sans, fontSize: `var(${name})`, color: textColor }}>
            Aa
          </div>
        </div>
      ))}
    </div>
  ),
};

export const FontWeights: Story = {
  render: () => (
    <div>
      <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 24 }}>Font Weights</h2>
      {fontWeights.map(({ name, value }) => (
        <div key={name} style={rowStyle}>
          <div style={varLabel}>{name} ({value})</div>
          <div style={{ fontFamily: sans, fontSize: 18, fontWeight: `var(${name})` as any, color: textColor }}>
            The quick brown fox jumps over the lazy dog
          </div>
        </div>
      ))}
    </div>
  ),
};

export const LetterSpacing: Story = {
  render: () => (
    <div>
      <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 24 }}>Letter Spacing</h2>
      {letterSpacings.map((name) => (
        <div key={name} style={rowStyle}>
          <div style={varLabel}>{name}</div>
          <div style={{ fontFamily: sans, fontSize: 16, letterSpacing: `var(${name})`, color: textColor }}>
            LETTER SPACING PREVIEW
          </div>
        </div>
      ))}
    </div>
  ),
};

export const LineHeight: Story = {
  render: () => (
    <div>
      <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 24 }}>Line Heights</h2>
      {lineHeights.map((name) => (
        <div key={name} style={{ ...rowStyle, alignItems: 'flex-start' }}>
          <div style={varLabel}>{name}</div>
          <div style={{
            fontFamily: sans,
            fontSize: 14,
            lineHeight: `var(${name})`,
            color: textColor,
            maxWidth: 400,
            backgroundColor: 'hsl(240 5% 12%)',
            padding: '8px 12px',
            borderRadius: 4,
          }}>
            Line height preview. This text wraps to multiple lines to demonstrate the vertical
            rhythm of each line-height token value.
          </div>
        </div>
      ))}
    </div>
  ),
};
