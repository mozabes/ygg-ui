import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScrollArea } from './ScrollArea';

const meta: Meta<typeof ScrollArea> = {
  title: 'Components/ScrollArea',
  component: ScrollArea,
  argTypes: { direction: { control: 'select', options: ['vertical', 'horizontal', 'both'] } },
};
export default meta;
type Story = StoryObj<typeof ScrollArea>;

export const Vertical: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <ScrollArea height={200}>
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          {Array.from({ length: 20 }, (_, i) => (
            <div key={i} style={{ padding: '0.5rem', background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>
              Row {i + 1}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <ScrollArea direction="horizontal">
        <div style={{ display: 'flex', gap: '0.5rem', width: 'max-content' }}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={{ padding: '1rem', background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>
              {i + 1}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  ),
};
