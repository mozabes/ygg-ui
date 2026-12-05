import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lightbox } from './Lightbox';
import { Image } from '../image/Image';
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
