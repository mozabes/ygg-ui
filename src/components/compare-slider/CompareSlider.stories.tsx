import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { CompareSlider } from './CompareSlider';

const meta: Meta<typeof CompareSlider> = { title: 'Components/CompareSlider', component: CompareSlider };
export default meta;
type Story = StoryObj;

const picture = (sky: string, land: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="${sky}"/><path d="M0 60Q40 40 80 60T160 55V90H0Z" fill="${land}"/></svg>`)}`;

export const Default: Story = {
  render: () => (
    <div style={{ width: '30rem' }}>
      <CompareSlider label="The field in winter and summer" beforeLabel="Winter" afterLabel="Summer" before={<img src={picture('#c9d6df', '#f4f7f9')} alt="Snow on the field" />} after={<img src={picture('#7cc4f0', '#4f9d5b')} alt="The field in summer" />} />
    </div>
  ),
  play: async ({ canvas }) => {
    const slider = canvas.getByRole<HTMLInputElement>('slider');
    slider.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(slider).toHaveAttribute('aria-valuetext', '60% Winter');
  },
};
