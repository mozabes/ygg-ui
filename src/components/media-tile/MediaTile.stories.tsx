import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { MediaTile } from './MediaTile';
import { Grid } from '../grid/Grid';
import { gradientSrc } from '../../stories/assets';

const meta: Meta<typeof MediaTile> = { title: 'Components/MediaTile', component: MediaTile, args: { title: 'The Long Way Home' } };
export default meta;
type Story = StoryObj<typeof MediaTile>;

const BOOKS = ['The Long Way Home', 'Tides', 'A Field Guide to Getting Lost in Small Towns', 'Northern Lights'];

export const Covers: Story = {
  render: () => (
    <Grid minColumnWidth="9rem" gap="large">
      {BOOKS.map((b, i) => <MediaTile key={b} href={`/books/${i}`} src={gradientSrc(i * 70)} title={b} subtitle="Ana Kim" />)}
    </Grid>
  ),
};

/** Albums are square, people are round, films on disk are wide. */
export const Shapes: Story = {
  render: () => (
    <Grid minColumnWidth="10rem" gap="large">
      <MediaTile ratio={1} src={gradientSrc(20)} title="Album" subtitle="2019" />
      <MediaTile ratio={1} rounded="circle" src={gradientSrc(120)} title="Artist" />
      <MediaTile ratio={16 / 9} src={gradientSrc(220)} title="Episode 4" badge="42:10" />
    </Grid>
  ),
};

/** No picture, and one that fails to load: the title stands in. */
export const TestFallback: Story = {
  name: 'Test: The title stands in for a missing picture',
  render: () => (
    <Grid minColumnWidth="9rem">
      <MediaTile title="No cover" src={null} data-testid="none" />
      <MediaTile title="Broken cover" src="/does-not-exist.png" data-testid="broken" />
    </Grid>
  ),
  play: async ({ canvas }) => {
    for (const [id, text] of [['none', 'No cover'], ['broken', 'Broken cover']]) {
      const picture = canvas.getByTestId(id).querySelector<HTMLElement>('[data-slot="media-tile-picture"]')!;
      await waitFor(() => expect(picture.querySelector('img')).toBeNull(), { timeout: 5000 });
      await expect(picture).toHaveTextContent(text);
      // The same shape as a tile that has one, so the grid doesn't jump.
      await expect(picture.offsetHeight / picture.offsetWidth).toBeCloseTo(1.5, 1);
    }
  },
};

export const TestPicking: Story = {
  name: 'Test: Picking several',
  render: function Picking() {
    const [picked, setPicked] = useState<string[]>(['a']);
    return (
      <Grid minColumnWidth="8rem" gap="small">
        {['a', 'b'].map((id, i) => (
          <MediaTile key={id} ratio={1} label={`Photo ${id}`} src={gradientSrc(i * 90)} selected={picked.includes(id)} onClick={() => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))} />
        ))}
      </Grid>
    );
  },
  play: async ({ canvas }) => {
    const a = canvas.getByRole('button', { name: 'Photo a' });
    const b = canvas.getByRole('button', { name: 'Photo b' });
    await expect(a).toHaveAttribute('aria-pressed', 'true');
    await expect(b).toHaveAttribute('aria-pressed', 'false');
    await userEvent.tab();
    await expect(a).toHaveFocus();
    // Focus shows on the picture, which would hide a shade behind it.
    await waitFor(() => expect(Number(getComputedStyle(a.firstElementChild!).opacity)).toBeLessThan(0.9));
    await userEvent.keyboard(' ');
    await userEvent.click(b);
    await expect(a).toHaveAttribute('aria-pressed', 'false');
    await expect(b).toHaveAttribute('aria-pressed', 'true');
  },
};
