import type { Meta, StoryObj } from '@storybook/react-vite';
import { Spinner } from './Spinner';

const meta: Meta<typeof Spinner> = {
  title: 'Components/Spinner',
  component: Spinner,
};

export default meta;
type Story = StoryObj<typeof Spinner>;

export const Default: Story = {};

export const CustomSize: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <span style={{ fontSize: '1rem' }}><Spinner /></span>
      <span style={{ fontSize: '1.5rem' }}><Spinner /></span>
      <span style={{ fontSize: '2rem' }}><Spinner /></span>
      <span style={{ fontSize: '3rem' }}><Spinner /></span>
    </div>
  ),
};

export const CustomColor: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '2rem' }}>
      <span style={{ '--ygg-spinner-indicator-color': 'hsl(142 71% 45%)' } as React.CSSProperties}>
        <Spinner />
      </span>
      <span style={{ '--ygg-spinner-indicator-color': 'hsl(38 92% 50%)' } as React.CSSProperties}>
        <Spinner />
      </span>
      <span style={{ '--ygg-spinner-indicator-color': 'hsl(0 84% 60%)' } as React.CSSProperties}>
        <Spinner />
      </span>
    </div>
  ),
};
