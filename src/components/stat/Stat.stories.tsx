import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stat } from './Stat';
import { Card } from '../card/Card';

const meta: Meta<typeof Stat> = { title: 'Components/Stat', component: Stat };
export default meta;
type Story = StoryObj<typeof Stat>;

export const Default: Story = { args: { label: 'Weekly workouts', value: '5', delta: '+2', trend: 'up', helpText: 'vs last week' } };

export const Row: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 12rem)', gap: '1rem' }}>
      <Card><Stat label="Revenue" value="$48.2k" delta="12%" trend="up" /></Card>
      <Card><Stat label="Error rate" value="0.8%" delta="0.3%" trend="up" upIsGood={false} /></Card>
      <Card><Stat label="Sessions" value="1,204" delta="0%" /></Card>
    </div>
  ),
};
