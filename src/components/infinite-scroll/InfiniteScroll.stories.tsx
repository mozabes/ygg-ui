import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { InfiniteScroll } from './InfiniteScroll';

const meta: Meta<typeof InfiniteScroll> = {
  title: 'Components/InfiniteScroll',
  component: InfiniteScroll,
  argTypes: { hasMore: { control: 'boolean' }, loading: { control: 'boolean' } },
};
export default meta;
type Story = StoryObj<typeof InfiniteScroll>;

function Demo() {
  const [count, setCount] = useState(20);
  const hasMore = count < 60;
  return (
    // tabIndex/role: the scroll container belongs to this story, not to InfiniteScroll, so
    // the keyboard-access affordance has to be added here.
    <div tabIndex={0} role="group" aria-label="Feed" style={{ height: 320, overflow: 'auto', maxWidth: 360 }}>
      <InfiniteScroll hasMore={hasMore} onLoadMore={() => setCount((c) => c + 20)}>
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          {Array.from({ length: count }, (_, i) => (
            <div key={i} style={{ padding: '0.5rem', background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>
              Item {i + 1}
            </div>
          ))}
        </div>
      </InfiniteScroll>
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };
