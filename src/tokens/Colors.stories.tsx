import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const shades = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const;

const primitiveScales = [
  'gray', 'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald',
  'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia',
  'pink', 'rose',
] as const;

const semanticScales = [
  { name: 'primary', source: 'blue' },
  { name: 'success', source: 'green' },
  { name: 'warning', source: 'amber' },
  { name: 'danger', source: 'red' },
  { name: 'neutral', source: 'gray' },
] as const;

const swatchStyle: React.CSSProperties = {
  width: 64,
  height: 48,
  borderRadius: 6,
  border: '1px solid hsl(240 5% 20%)',
  flexShrink: 0,
};

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--ygg-font-mono, monospace)',
  fontSize: 11,
  color: 'var(--ygg-color-neutral-400, #777)',
  textAlign: 'center',
  marginTop: 4,
};

const scaleNameStyle: React.CSSProperties = {
  fontFamily: 'var(--ygg-font-sans)',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--ygg-color-neutral-50, #f5f5f5)',
  textTransform: 'capitalize',
  width: 70,
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
};

function ColorRow({ prefix, name }: { prefix: string; name: string }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 12 }}>
      <div style={scaleNameStyle}>{name}</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {shades.map((shade) => {
          const varName = `--ygg-color-${prefix}-${shade}`;
          return (
            <div key={shade} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ ...swatchStyle, backgroundColor: `var(${varName})` }} title={varName} />
              <div style={labelStyle}>{shade}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PrimitiveColors() {
  return (
    <div>
      <h2 style={{ fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-color-neutral-50)', marginBottom: 24 }}>
        Primitive Colors
      </h2>
      {primitiveScales.map((scale) => (
        <ColorRow key={scale} prefix={scale} name={scale} />
      ))}
    </div>
  );
}

function SemanticColors() {
  return (
    <div>
      <h2 style={{ fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-color-neutral-50)', marginBottom: 24 }}>
        Semantic Colors
      </h2>
      {semanticScales.map(({ name, source }) => (
        <div key={name}>
          <ColorRow prefix={name} name={name} />
          <div style={{ fontFamily: 'var(--ygg-font-mono, monospace)', fontSize: 11, color: 'var(--ygg-color-neutral-400)', marginLeft: 78, marginTop: -8, marginBottom: 16 }}>
            maps to {source}
          </div>
        </div>
      ))}
    </div>
  );
}

const meta: Meta = {
  title: 'Design Tokens/Colors',
  parameters: { a11y: { disable: true } },
};
export default meta;

type Story = StoryObj;

export const Primitive: Story = {
  render: () => <PrimitiveColors />,
};

export const Semantic: Story = {
  render: () => <SemanticColors />,
};

export const AllColors: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
      <PrimitiveColors />
      <SemanticColors />
    </div>
  ),
};
