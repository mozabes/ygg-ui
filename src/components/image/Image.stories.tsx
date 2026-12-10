import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Image } from './Image';
import { gradientSrc } from '../../stories/assets';

const meta: Meta<typeof Image> = { title: 'Components/Image', component: Image };
export default meta;
type Story = StoryObj<typeof Image>;

export const Default: Story = { args: { src: gradientSrc(250), alt: 'Gradient', ratio: 16 / 9, rounded: true, style: { width: '20rem' } } };
export const Broken: Story = { args: { src: '/does-not-exist.png', alt: 'Missing', ratio: 16 / 9, rounded: true, style: { width: '20rem' } } };

/** A logo with a version for dark themes: each frame shows the file that suits its theme. */
export const DarkSrc: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--ygg-spacing-large)' }}>
      <div className="ygg-theme-light" style={{ padding: 'var(--ygg-spacing-medium)', background: 'var(--ygg-body-background-color)' }}>
        <Image src={gradientSrc(30)} darkSrc={gradientSrc(200)} alt="Light logo" ratio={1} loading="eager" style={{ width: '4rem' }} />
      </div>
      <div className="ygg-theme-dark" style={{ padding: 'var(--ygg-spacing-medium)', background: 'var(--ygg-body-background-color)' }}>
        <Image src={gradientSrc(30)} darkSrc={gradientSrc(200)} alt="Dark logo" ratio={1} loading="eager" style={{ width: '4rem' }} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(c.getByAltText('Dark logo').getAttribute('src')).toBe(gradientSrc(200)));
    await expect(c.getByAltText('Light logo').getAttribute('src')).toBe(gradientSrc(30));
    // Switching a frame's theme swaps the file.
    const lightFrame = c.getByAltText('Light logo').closest('.ygg-theme-light')!;
    lightFrame.className = 'ygg-theme-dark';
    await waitFor(() => expect(c.getByAltText('Light logo').getAttribute('src')).toBe(gradientSrc(200)));
  },
};
