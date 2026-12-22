import { useEffect, useRef, useState } from 'react';
import { Card, Code, Heading, Stack, Text, Toggle } from '@mozabes/ygg-ui';
import { BASE } from '../router';
import { SHAPES } from './shapes';

const WIDTHS = [
  { label: 'Phone', width: '24rem' },
  { label: 'Tablet', width: '48rem' },
  { label: 'Full width', width: '100%' },
];

/** A page shape in a frame of its own, so its width is the only screen it knows. */
export function ShapeFrame({ name, what, code }: { name: string; what: string; code: string }) {
  const [width, setWidth] = useState('100%');
  return (
    <Stack gap="medium">
      <Stack direction="row" justify="between" align="end" wrap>
        <Stack gap="2xSmall">
          <Heading level={3} size="medium">{name}</Heading>
          <Text tone="muted">{what}</Text>
        </Stack>
        <Stack direction="row" gap="small" role="group" aria-label={`Width of ${name}`} wrap>
          {WIDTHS.map((w) => <Toggle key={w.label} pressed={width === w.width} onPressedChange={() => setWidth(w.width)}>{w.label}</Toggle>)}
        </Stack>
      </Stack>
      <Card padded={false} className="shape" style={{ width }}>
        <iframe src={`${BASE}/layout/${name}`} title={`${name}, live`} loading="lazy" />
      </Card>
      <Code block copyable language="tsx" maxHeight="20rem">{code}</Code>
    </Stack>
  );
}

/** What is in the frame: the shape alone, in the theme of the page around it. */
export function ShapeAlone({ name }: { name: string }) {
  const shape = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.parent === window) return;
    const outer = window.parent.document.documentElement;
    const follow = () => (document.documentElement.className = outer.className);
    follow();
    const observer = new MutationObserver(follow);
    observer.observe(outer, { attributeFilter: ['class'] });
    // As tall as the shape, except the one that is as tall as its screen.
    const frame = window.frameElement as HTMLElement | null;
    const box = shape.current;
    const fit = new ResizeObserver(() => {
      if (frame && box) frame.style.height = `${box.offsetHeight}px`;
    });
    if (box && name !== 'centered-screen') fit.observe(box);
    return () => {
      observer.disconnect();
      fit.disconnect();
    };
  }, [name]);
  const found = SHAPES.find((s) => s.name === name);
  return found ? <div ref={shape} className={name === 'centered-screen' ? undefined : 'shapeAlone'} data-gutter={/<Container/.test(found.code) || undefined}><found.Shape /></div> : null;
}
