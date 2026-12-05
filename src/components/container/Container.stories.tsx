import type { Meta, StoryObj } from '@storybook/react-vite';
import { Container } from './Container';

const meta: Meta<typeof Container> = {
  title: 'Components/Container',
  component: Container,
  argTypes: {
    size: { control: 'select', options: ['small', 'medium', 'large', 'xLarge', 'full'] },
    centered: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof Container>;

const Band = ({ children }: { children: React.ReactNode }) => (
  <div style={{ background: 'var(--ygg-surface-raised-color)', padding: '0.75rem', borderRadius: '0.25rem' }}>
    {children}
  </div>
);

export const Default: Story = {
  render: () => (
    <Container>
      <Band>Large container (default)</Band>
    </Container>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      {(['small', 'medium', 'large', 'xLarge', 'full'] as const).map((size) => (
        <Container key={size} size={size}>
          <Band>{size}</Band>
        </Container>
      ))}
    </div>
  ),
};
