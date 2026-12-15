import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Stack } from './Stack';

const meta: Meta<typeof Stack> = {
  title: 'Components/Stack',
  component: Stack,
  argTypes: {
    direction: { control: 'select', options: ['row', 'column'] },
    gap: { control: 'select', options: ['none', 'xSmall', 'small', 'medium', 'large', 'xLarge'] },
    align: { control: 'select', options: ['start', 'center', 'end', 'stretch', 'baseline'] },
    justify: { control: 'select', options: ['start', 'center', 'end', 'between', 'around'] },
    wrap: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof Stack>;

const Box = ({ children }: { children: React.ReactNode }) => (
  <div style={{ padding: '0.5rem 0.875rem', background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>
    {children}
  </div>
);

export const Row: Story = {
  render: () => (
    <Stack direction="row" gap="small">
      <Box>One</Box>
      <Box>Two</Box>
      <Box>Three</Box>
    </Stack>
  ),
};

export const Column: Story = {
  render: () => (
    <Stack direction="column" gap="small">
      <Box>One</Box>
      <Box>Two</Box>
      <Box>Three</Box>
    </Stack>
  ),
};

export const Justify: Story = {
  render: () => (
    <Stack direction="column" gap="medium">
      {(['start', 'center', 'end', 'between', 'around'] as const).map((justify) => (
        <Stack key={justify} direction="row" gap="small" justify={justify}>
          <Box>{justify}</Box>
          <Box>b</Box>
          <Box>c</Box>
        </Stack>
      ))}
    </Stack>
  ),
};

export const TestLayout: Story = {
  name: 'Test: Layout',
  render: () => (
    <Stack direction="row" gap="medium" align="center" data-testid="stack">
      <Box>One</Box>
      <Box>Two</Box>
    </Stack>
  ),
  play: async ({ canvas }) => {
    const css = getComputedStyle(canvas.getByTestId('stack'));
    expect(css.flexDirection).toBe('row');
    expect(css.columnGap).toBe('16px');
    expect(css.alignItems).toBe('center');
  },
};
