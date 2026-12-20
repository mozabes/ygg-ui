import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lightbox } from './Lightbox';
import { Image } from '../image/Image';
import { expect, fireEvent } from 'storybook/test';
import { gradientSrc } from '../../stories/assets';

const meta: Meta<typeof Lightbox> = { title: 'Components/Lightbox', component: Lightbox };
export default meta;
type Story = StoryObj<typeof Lightbox>;

const items = [200, 260, 320, 20].map((h, i) => ({ src: gradientSrc(h), alt: `Image ${i + 1}`, caption: `Gradient ${i + 1}` }));

export const Gallery: Story = {
  render: () => {
    const [index, setIndex] = useState<number | null>(null);
    return (
      <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 8rem)', gap: '0.5rem' }}>
          {items.map((it, i) => (
            <button key={it.src} type="button" onClick={() => setIndex(i)} style={{ padding: 0, border: 0, background: 'none', cursor: 'zoom-in' }}>
              <Image src={it.src} alt={it.alt} ratio={1} rounded style={{ width: '100%' }} />
            </button>
          ))}
        </div>
        <Lightbox items={items} index={index} onIndexChange={setIndex} />
      </>
    );
  },
};

export const TestSwipe: Story = {
  name: 'Test: Swipe',
  // The counter sits on the dialog's dark ::backdrop, which axe can't see: it measures the page behind.
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
  render: () => {
    const [index, setIndex] = useState<number | null>(0);
    return <Lightbox items={[{ src: gradientSrc(0), alt: 'First' }, { src: gradientSrc(1), alt: 'Second' }]} index={index} onIndexChange={setIndex} />;
  },
  play: async ({ canvas }) => {
    const swipe = (el: Element, x: number, y: number) => {
      const touch = (clientX: number, clientY: number) => [new Touch({ identifier: 1, target: el, clientX, clientY })];
      fireEvent.touchStart(el, { touches: touch(300, 300), changedTouches: touch(300, 300) });
      fireEvent.touchEnd(el, { touches: [], changedTouches: touch(300 + x, 300 + y) });
    };
    const first = await canvas.findByRole('img', { name: 'First' });
    // Mostly downwards, or barely moved, is not a swipe.
    swipe(first, -80, 200);
    swipe(first, -20, 0);
    expect(canvas.getByRole('img', { name: 'First' })).toBeInTheDocument();
    swipe(first, -120, 10);
    swipe(await canvas.findByRole('img', { name: 'Second' }), 120, 10);
    expect(await canvas.findByRole('img', { name: 'First' })).toBeInTheDocument();

    // The frame is exactly the window, so nothing in it, the close button included, is off screen.
    const dialog = canvas.getByRole('dialog');
    expect(dialog.scrollWidth).toBe(dialog.clientWidth);
    expect(dialog.scrollHeight).toBe(dialog.clientHeight);
  },
};
