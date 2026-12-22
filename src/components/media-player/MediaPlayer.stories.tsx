import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, spyOn, userEvent, waitFor } from 'storybook/test';
import { MediaPlayer } from './MediaPlayer';

const meta: Meta<typeof MediaPlayer> = { title: 'Components/MediaPlayer', component: MediaPlayer, decorators: [(S) => <div style={{ width: '36rem' }}><S /></div>] };
export default meta;
type Story = StoryObj<typeof MediaPlayer>;

export const Video: Story = { args: { src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm' } };
export const Audio: Story = { args: { src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3', title: 'T-Rex roar' } };

/** Two seconds of silence, so the test needs no network. */
function silence() {
  const rate = 8000;
  const bytes = new DataView(new ArrayBuffer(44 + rate * 2));
  const text = (at: number, s: string) => [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  bytes.setUint32(4, 36 + rate * 2, true);
  text(8, 'WAVEfmt ');
  bytes.setUint32(16, 16, true);
  bytes.setUint16(20, 1, true);
  bytes.setUint16(22, 1, true);
  bytes.setUint32(24, rate, true);
  bytes.setUint32(28, rate, true);
  bytes.setUint16(32, 1, true);
  bytes.setUint16(34, 8, true);
  text(36, 'data');
  bytes.setUint32(40, rate * 2, true);
  for (let i = 44; i < bytes.byteLength; i++) bytes.setUint8(i, 128);
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
}

export const TestKeyboard: Story = {
  name: 'Test: Keyboard',
  args: { src: silence(), type: 'audio', title: 'Silence', muted: true },
  play: async ({ canvas, canvasElement }) => {
    const media = canvasElement.querySelector('audio')!;
    expect(canvas.getByRole('group', { name: 'Silence' })).toBeInTheDocument();
    await waitFor(() => expect(media.duration).toBeCloseTo(2, 1));

    // Space on a button is that button, not play.
    const mute = canvas.getByRole('button', { name: 'Unmute' });
    mute.focus();
    await userEvent.keyboard(' ');
    await waitFor(() => expect(media.muted).toBe(false));
    expect(media.paused).toBe(true);

    await userEvent.keyboard('m');
    await waitFor(() => expect(media.muted).toBe(true));
    // Chromium won't really play without a real click, so only the request is checked.
    const play = spyOn(media, 'play').mockResolvedValue();
    await userEvent.keyboard('k');
    expect(play).toHaveBeenCalledOnce();

    canvas.getByRole('slider', { name: 'Seek' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(media.currentTime).toBeCloseTo(2, 1));

    await userEvent.click(canvas.getByRole('button', { name: 'Playback speed 1×' }));
    expect(media.playbackRate).toBe(1.25);
  },
};

export const TestPicture: Story = {
  name: 'Test: Clicking the picture',
  args: { src: silence(), type: 'video', title: 'Clip', muted: true, onExpandedChange: fn() },
  play: async ({ args, canvas, canvasElement }) => {
    const media = canvasElement.querySelector('video')!;
    await waitFor(() => expect(media.duration).toBeCloseTo(2, 1));
    const play = spyOn(media, 'play').mockResolvedValue();
    const box = media.getBoundingClientRect();
    const click = (at: number) => fireEvent.click(media, { clientX: box.left + box.width * at, clientY: box.top + 20 });
    const cue = () => canvasElement.querySelector('[data-slot="media-player-cue"]')?.getAttribute('data-cue');

    // Twice on the right jumps ahead (to the end of this short clip), and doesn't play.
    click(0.9);
    click(0.9);
    await waitFor(() => expect(cue()).toBe('forward'));
    expect(media.currentTime).toBeCloseTo(2, 1);
    // Twice on the left goes back.
    click(0.1);
    click(0.1);
    await waitFor(() => expect(cue()).toBe('back'));
    expect(media.currentTime).toBe(0);
    await waitFor(() => expect(cue()).toBeUndefined());
    expect(play).not.toHaveBeenCalled();

    // The middle answers at once; one click on a side does once no second one came.
    click(0.5);
    expect(play).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(cue()).toBe('play'));
    click(0.9);
    expect(play).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));

    await userEvent.click(canvas.getByRole('button', { name: 'Expand' }));
    expect(args.onExpandedChange).toHaveBeenCalledWith(true);
  },
};
