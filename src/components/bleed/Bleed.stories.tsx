import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Container } from '../container/Container';
import { Bleed } from './Bleed';

const meta: Meta<typeof Bleed> = { title: 'Components/Bleed', component: Bleed };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <Container size="xSmall" data-testid="container">
      <p>Text keeps to the gutter.</p>
      <Bleed data-testid="bleed"><div style={{ height: '6rem', background: 'var(--ygg-surface-raised-color)' }} /></Bleed>
    </Container>
  ),
  play: async ({ canvas }) => {
    expect(canvas.getByTestId('bleed').getBoundingClientRect().width).toBe(canvas.getByTestId('container').getBoundingClientRect().width);
  },
};
