import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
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

export const TestRef: StoryObj = {
  name: 'Test: ref reaches the element that takes the props',
  render: () => <VirtualList items={['a', 'b']} itemHeight={24} height={80} renderItem={(x) => x} aria-label="Letters" ref={(el) => { el?.setAttribute('data-ref', 'yes'); }} data-testid="panel" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('panel')).toHaveAttribute('data-ref', 'yes');
  },
};
