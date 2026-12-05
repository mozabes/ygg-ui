import type { Meta, StoryObj } from '@storybook/react-vite';
import { VirtualList } from './VirtualList';

const meta: Meta<typeof VirtualList> = {
  title: 'Components/VirtualList',
  component: VirtualList,
};
export default meta;
type Story = StoryObj<typeof VirtualList>;

const ITEMS = Array.from({ length: 10_000 }, (_, i) => `Row ${i + 1}`);

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <p style={{ color: 'var(--ygg-text-muted)', marginBottom: '0.5rem' }}>
        10,000 rows — only the visible window is mounted.
      </p>
      <VirtualList
        items={ITEMS}
        itemHeight={36}
        height={300}
        renderItem={(item) => (
          <div
            style={{
              height: 36,
              display: 'flex',
              alignItems: 'center',
              padding: '0 0.75rem',
              borderBottom: '1px solid var(--ygg-surface-border-soft-color)',
            }}
          >
            {item}
          </div>
        )}
      />
    </div>
  ),
};
