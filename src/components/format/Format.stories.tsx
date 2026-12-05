import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormatBytes, FormatDate, FormatNumber, RelativeTime } from './Format';

const meta: Meta = { title: 'Components/Format' };
export default meta;
type Story = StoryObj;

const row = { display: 'grid', gridTemplateColumns: '10rem 1fr', gap: '0.5rem 1rem', fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-body-color)' } as const;

export const All: Story = {
  render: () => (
    <div style={row}>
      <span>Number</span><FormatNumber value={1234567.891} />
      <span>Currency</span><FormatNumber value={1234.5} style="currency" currency="USD" />
      <span>Percent</span><FormatNumber value={0.4567} style="percent" maximumFractionDigits={1} />
      <span>Compact</span><FormatNumber value={2_400_000} notation="compact" />
      <span>Date</span><FormatDate value="2026-11-28T12:00:00" />
      <span>Date + time</span><FormatDate value="2026-11-28T12:00:00" dateStyle="full" timeStyle="short" />
      <span>Relative</span><RelativeTime value={Date.now() - 3 * 3600_000} />
      <span>Relative (future)</span><RelativeTime value={Date.now() + 2 * 86400_000} />
      <span>Bytes</span><FormatBytes value={1536} />
      <span>Bytes (large)</span><FormatBytes value={7_340_032_000} />
    </div>
  ),
};
