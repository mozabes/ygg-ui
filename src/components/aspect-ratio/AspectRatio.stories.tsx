import type { Meta, StoryObj } from '@storybook/react-vite';
import { AspectRatio } from './AspectRatio';

const meta: Meta<typeof AspectRatio> = {
  title: 'Components/AspectRatio',
  component: AspectRatio,
  argTypes: { ratio: { control: 'number' } },
};
export default meta;
type Story = StoryObj<typeof AspectRatio>;

const Fill = ({ label }: { label: string }) => (
  <div
    style={{
      width: '100%',
      height: '100%',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--ygg-surface-raised-color)',
      color: 'var(--ygg-text-muted)',
      borderRadius: '0.25rem',
    }}
  >
    {label}
  </div>
);

export const Default: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <AspectRatio ratio={16 / 9}>
        <Fill label="16 : 9" />
      </AspectRatio>
    </div>
  ),
};

export const Ratios: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', width: 640 }}>
      {([[1, '1 : 1'], [4 / 3, '4 : 3'], [21 / 9, '21 : 9']] as const).map(([r, label]) => (
        <div key={label} style={{ flex: 1 }}>
          <AspectRatio ratio={r}>
            <Fill label={label} />
          </AspectRatio>
        </div>
      ))}
    </div>
  ),
};
