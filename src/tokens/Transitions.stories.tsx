import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const textColor = 'var(--ygg-color-neutral-50, #f5f5f5)';
const mutedColor = 'var(--ygg-color-neutral-400, #777)';
const mono = 'var(--ygg-font-mono, monospace)';
const sans = 'var(--ygg-font-sans)';

const transitionTokens = [
  { name: '--ygg-transition-x-slow', value: '1000ms' },
  { name: '--ygg-transition-slow', value: '500ms' },
  { name: '--ygg-transition-medium', value: '250ms' },
  { name: '--ygg-transition-fast', value: '150ms' },
  { name: '--ygg-transition-x-fast', value: '50ms' },
];

const meta: Meta = {
  title: 'Design Tokens/Transitions',
  parameters: { a11y: { disable: true } },
};
export default meta;

type Story = StoryObj;

export const Durations: Story = {
  render: () => {
    const [active, setActive] = useState(false);
    return (
      <div>
        <h2 style={{ fontFamily: sans, color: textColor, marginBottom: 16 }}>Transition Durations</h2>
        <button
          onClick={() => setActive(!active)}
          style={{
            marginBottom: 24,
            padding: '6px 16px',
            border: '1px solid var(--ygg-color-neutral-600)',
            borderRadius: 'var(--ygg-border-radius-medium)',
            backgroundColor: 'var(--ygg-color-neutral-800)',
            color: textColor,
            cursor: 'pointer',
            fontFamily: sans,
          }}
        >
          Toggle
        </button>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '500px' }}>
          {transitionTokens.map(({ name, value }) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontFamily: mono, fontSize: 11, color: mutedColor, width: 240, flexShrink: 0 }}>
                {name} ({value})
              </div>
              <div
                style={{
                  width: active ? 240 : 48,
                  height: 32,
                  backgroundColor: 'var(--ygg-color-primary-500)',
                  borderRadius: 'var(--ygg-border-radius-medium)',
                  transitionProperty: 'width',
                  transitionDuration: `var(${name})`,
                  transitionTimingFunction: 'ease',
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  },
};
