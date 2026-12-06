import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Progress } from './Progress';

const meta: Meta<typeof Progress> = {
  title: 'Components/Progress',
  component: Progress,
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    variant: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'danger', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    indeterminate: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Progress>;

export const Default: Story = {
  args: {
    value: 60,
    label: 'Uploading...',
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 400 }}>
      <Progress value={20} variant="primary" label="Primary" />
      <Progress value={40} variant="success" label="Success" />
      <Progress value={60} variant="warning" label="Warning" />
      <Progress value={80} variant="danger" label="Danger" />
      <Progress value={50} variant="neutral" label="Neutral" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 400 }}>
      <Progress value={50} size="small" label="Small" />
      <Progress value={50} size="medium" label="Medium" />
      <Progress value={50} size="large" label="Large" />
    </div>
  ),
};

export const Indeterminate: Story = {
  args: {
    indeterminate: true,
    label: 'Loading...',
  },
};

export const Complete: Story = {
  args: {
    value: 100,
    variant: 'success',
    label: 'Complete',
  },
};

const minutes = [
  { position: 'Keeper', min: 12, max: 40 },
  { position: 'Defender', min: 22, max: 40 },
  { position: 'Midfield', min: 31, max: 40 },
  { position: 'Forward', min: 9, max: 40 },
];

/**
 * `layout="inline"` puts label, bar and value on one row; `valueLabel` replaces the percentage.
 * `labelWidth`/`valueWidth` fix the outer columns so a stack of meters lines up.
 */
export const InlineMeters: Story = {
  render: () => (
    <div data-testid="meters" style={{ display: 'grid', gap: 'var(--ygg-spacing-x-small)', maxWidth: 360 }}>
      {minutes.map((m) => (
        <Progress key={m.position} layout="inline" label={m.position} value={m.min} max={m.max} valueLabel={`${m.min} min`} labelWidth="5rem" valueWidth="3.5rem" size="small" />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bars = within(canvasElement).getAllByRole('progressbar');
    await expect(bars).toHaveLength(4);
    await expect(bars[0]).toHaveAttribute('aria-valuetext', '12 min');
    const lefts = new Set(bars.map((b) => Math.round(b.getBoundingClientRect().left)));
    await expect(lefts.size).toBe(1);
    const widths = new Set(bars.map((b) => Math.round(b.getBoundingClientRect().width)));
    await expect(widths.size).toBe(1);
  },
};

export const ValueLabel: Story = {
  args: { value: 3, max: 4, label: 'Quarters played', valueLabel: '3 of 4', variant: 'success' },
};
