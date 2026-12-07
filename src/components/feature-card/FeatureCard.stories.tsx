import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { FeatureCard, StatCard } from './FeatureCard';

const meta: Meta<typeof FeatureCard> = { title: 'Components/FeatureCard', component: FeatureCard };
export default meta;
type Story = StoryObj<typeof FeatureCard>;

export const Features: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, width: 840 }}>
      <FeatureCard label="01" title="Text you can hold in your head">A file is JSON with friendly values.</FeatureCard>
      <FeatureCard label="02" title="Fast where it counts">Light scenes cost next to nothing.</FeatureCard>
      <FeatureCard label="03" title="Checked, not hoped">Every sample is compared pixel by pixel.</FeatureCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getAllByRole('heading', { level: 3 })).toHaveLength(3);
  },
};

export const Stats: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, width: 840 }}>
      <StatCard label="Median load" value="4.8×">faster than a .lottie file</StatCard>
      <StatCard label="Frame cost" value="up to 31×">on heavy scenes</StatCard>
      <StatCard label="Samples" value="33">each checked on every commit</StatCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getByText('4.8×')).toBeInTheDocument();
  },
};
