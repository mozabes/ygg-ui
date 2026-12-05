import type { Meta, StoryObj } from '@storybook/react-vite';
import { Image } from './Image';
import { gradientSrc } from '../../stories/assets';

const meta: Meta<typeof Image> = { title: 'Components/Image', component: Image };
export default meta;
type Story = StoryObj<typeof Image>;

export const Default: Story = { args: { src: gradientSrc(250), alt: 'Gradient', ratio: 16 / 9, rounded: true, style: { width: '20rem' } } };
export const Broken: Story = { args: { src: '/does-not-exist.png', alt: 'Missing', ratio: 16 / 9, rounded: true, style: { width: '20rem' } } };
