import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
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

export const CustomWidth: StoryObj<typeof Container> = {
  render: () => (
    <div style={{ ['--ygg-container-max' as string]: '40rem', ['--ygg-container-gutter' as string]: '28px' }}>
      <Container size="custom" data-testid="c">
        Width and gutter come from --ygg-container-max and --ygg-container-gutter.
      </Container>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('[data-testid="c"]') as HTMLElement;
    const cs = getComputedStyle(el);
    if (cs.maxWidth !== '640px' || cs.paddingLeft !== '28px') throw new Error(`got ${cs.maxWidth} / ${cs.paddingLeft}`);
  },
};

/** A reading width inside a padded page: no gutters, so text lines up with the page edge. */
export const NoGutter: Story = {
  args: { size: 'small', centered: false, gutter: false, children: 'A capped reading width that lines up with the page.' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.firstElementChild as HTMLElement).paddingLeft).toBe('0px');
  },
};
