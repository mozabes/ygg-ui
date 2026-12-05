import { useState } from 'react';
import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import * as icons from './Icon';
import { Icon } from './Icon';

const meta: Meta<typeof Icon> = {
  title: 'Components/Icon',
  component: Icon,
  parameters: {
    docs: {
      description: {
        component:
          'Stroke icons on a 24×24 grid, `currentColor`, `1em` by default so they follow the text size. Decorative unless given a `label`. `<Icon>` takes your own paths for anything missing.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Icon>;

const named = Object.entries(icons).filter(([name]) => name !== 'Icon' && name.endsWith('Icon')) as [string, typeof icons.HomeIcon][];

export const Gallery: Story = {
  render: function Render() {
    const [size, setSize] = useState(24);
    return (
      <div style={{ display: 'grid', gap: 'var(--ygg-spacing-medium)', fontFamily: 'var(--ygg-font-sans)' }}>
        <label style={{ display: 'flex', gap: 'var(--ygg-spacing-small)', alignItems: 'center', fontSize: 'var(--ygg-font-size-small)' }}>
          Size
          <input type="range" min={12} max={48} value={size} onChange={(e) => setSize(Number(e.target.value))} />
          {size}px
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(8.5rem, 1fr))', gap: 'var(--ygg-spacing-x-small)' }}>
          {named.map(([name, C]) => (
            <div
              key={name}
              data-testid="icon-cell"
              style={{
                display: 'grid',
                justifyItems: 'center',
                gap: 'var(--ygg-spacing-2x-small)',
                padding: 'var(--ygg-spacing-small)',
                border: '1px solid var(--ygg-surface-border-soft-color)',
                borderRadius: 'var(--ygg-border-radius-medium)',
                color: 'var(--ygg-text-strong)',
              }}
            >
              <C size={size} />
              <code style={{ fontSize: 'var(--ygg-font-size-2x-small)', color: 'var(--ygg-text-muted)' }}>{name.replace(/Icon$/, '')}</code>
            </div>
          ))}
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByTestId('icon-cell').length).toBe(named.length);
  },
};

export const Custom: Story = {
  render: () => (
    <span style={{ fontSize: 'var(--ygg-font-size-3x-large)', color: 'var(--ygg-text-accent)' }}>
      <Icon label="Soccer pitch">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 12h18" />
        <circle cx="12" cy="12" r="3" />
      </Icon>
    </span>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Soccer pitch' })).toBeInTheDocument();
  },
};
