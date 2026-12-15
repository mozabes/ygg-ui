/** Reads any CSS colour back as pixels, so tests can measure what was painted, not what was written. */
function pixel(css: string): [number, number, number] {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.fillStyle = css;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

const luminance = (css: string) => {
  const [r, g, b] = pixel(css).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast of two tokens as they resolve on `el`. */
export function tokenContrast(el: HTMLElement, a: string, b: string): number {
  const probe = document.createElement('i');
  el.append(probe);
  const at = (token: string) => {
    probe.style.backgroundColor = `var(--ygg-${token})`;
    return luminance(getComputedStyle(probe).backgroundColor);
  };
  const [x, y] = [at(a), at(b)];
  probe.remove();
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
