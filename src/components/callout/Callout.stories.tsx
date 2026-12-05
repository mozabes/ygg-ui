import type { Meta, StoryObj } from '@storybook/react-vite';
import { Callout } from './Callout';

const meta: Meta<typeof Callout> = {
  title: 'Components/Callout',
  component: Callout,
  argTypes: {
    variant: { control: 'select', options: ['primary', 'success', 'warning', 'danger', 'neutral'] },
  },
};
export default meta;
type Story = StoryObj<typeof Callout>;

export const Default: Story = {
  args: { title: 'Good to know', children: 'Tokens are generated — never hand-edit the CSS.' },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem', maxWidth: 520 }}>
      {(['primary', 'success', 'warning', 'danger', 'neutral'] as const).map((variant) => (
        <Callout key={variant} variant={variant} title={variant}>
          A {variant} callout with a short body.
        </Callout>
      ))}
    </div>
  ),
};

export const WithoutTitle: Story = {
  args: { children: 'A callout can be a single line with no heading.' },
};
