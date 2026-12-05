import type { Meta, StoryObj } from '@storybook/react-vite';
import { Banner } from './Banner';
import { Button } from '../button/Button';

const meta: Meta<typeof Banner> = {
  title: 'Components/Banner',
  component: Banner,
  argTypes: {
    variant: { control: 'select', options: ['primary', 'success', 'warning', 'danger', 'neutral'] },
  },
};
export default meta;
type Story = StoryObj<typeof Banner>;

export const Default: Story = { args: { children: 'A new version of the app is available.' } };

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      {(['primary', 'success', 'warning', 'danger', 'neutral'] as const).map((variant) => (
        <Banner key={variant} variant={variant}>
          This is a {variant} banner.
        </Banner>
      ))}
    </div>
  ),
};

export const WithActions: Story = {
  render: () => (
    <Banner variant="primary" actions={<Button size="small" variant="primary">Reload</Button>} onDismiss={() => {}}>
      A new version of the app is available.
    </Banner>
  ),
};
