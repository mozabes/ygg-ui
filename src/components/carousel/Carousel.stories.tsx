import type { Meta, StoryObj } from '@storybook/react-vite';
import { Carousel } from './Carousel';
import { Image } from '../image/Image';
import { gradientSrc } from '../../stories/assets';

const meta: Meta<typeof Carousel> = { title: 'Components/Carousel', component: Carousel, decorators: [(S) => <div style={{ width: '36rem' }}><S /></div>] };
export default meta;
type Story = StoryObj<typeof Carousel>;

const slides = [0, 40, 80, 120, 160, 200].map((h) => <Image key={h} src={gradientSrc(h)} alt="" ratio={16 / 9} rounded style={{ width: '100%' }} />);

export const Single: Story = { args: { children: slides } };
export const ThreeUp: Story = { args: { children: slides, perView: 3 } };
export const Autoplay: Story = { args: { children: slides, autoplay: 3000 } };
