import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Grid, GridItem } from './Grid';

const meta: Meta<typeof Grid> = {
  title: 'Components/Grid',
  component: Grid,
  argTypes: {
    columns: { control: 'number' },
    gap: { control: 'select', options: ['none', '3xSmall', '2xSmall', 'xSmall', 'small', 'medium', 'large', 'xLarge'] },
  },
};
export default meta;
type Story = StoryObj<typeof Grid>;

const Cell = ({ n }: { n: number }) => (
  <div
    style={{
      gridColumn: 'span 3',
      padding: '0.75rem',
      textAlign: 'center',
      background: 'var(--ygg-surface-raised-color)',
      borderRadius: '0.25rem',
    }}
  >
    {n}
  </div>
);

export const Default: Story = {
  render: () => (
    <Grid>
      {Array.from({ length: 8 }, (_, i) => (
        <Cell key={i} n={i + 1} />
      ))}
    </Grid>
  ),
};

export const Gaps: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {(['xSmall', 'medium', 'xLarge'] as const).map((gap) => (
        <div key={gap}>
          <p style={{ color: 'var(--ygg-text-muted)', marginBottom: '0.5rem' }}>{gap}</p>
          <Grid gap={gap}>
            {Array.from({ length: 4 }, (_, i) => (
              <Cell key={i} n={i + 1} />
            ))}
          </Grid>
        </div>
      ))}
    </div>
  ),
};

export const Spans: Story = {
  render: () => (
    <Grid columns={4} gap="small" collapse data-testid="grid">
      <GridItem span={2} rowSpan={2} data-testid="big"><div style={{ height: '100%', minHeight: '8rem', background: 'var(--ygg-surface-raised-color)' }}>Big</div></GridItem>
      <GridItem span={2}>Wide</GridItem>
      <GridItem>One</GridItem>
      <GridItem>Two</GridItem>
      <GridItem span="full" data-testid="full">Full</GridItem>
    </Grid>
  ),
  play: async ({ canvas }) => {
    const width = (id: string) => canvas.getByTestId(id).getBoundingClientRect().width;
    expect(width('full')).toBe(width('grid'));
    // Half on a wide screen, all of it on a phone.
    expect(Math.abs(width('big') - (innerWidth < 640 ? width('grid') : (width('grid') - 12) / 2))).toBeLessThan(8);
  },
};
