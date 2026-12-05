import type { Meta, StoryObj } from '@storybook/react-vite';
import { MediaPlayer } from './MediaPlayer';

const meta: Meta<typeof MediaPlayer> = { title: 'Components/MediaPlayer', component: MediaPlayer, decorators: [(S) => <div style={{ width: '36rem' }}><S /></div>] };
export default meta;
type Story = StoryObj<typeof MediaPlayer>;

export const Video: Story = { args: { src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm' } };
export const Audio: Story = { args: { src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3', title: 'T-Rex roar' } };
