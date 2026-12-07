import type { ReactNode } from 'react';

export interface Demo {
  /** The component's folder in src/components; the build fails if one has no demo. */
  id: string;
  name: string;
  /** Take the whole row. */
  wide?: boolean;
  render: () => ReactNode;
}

export const options = (...labels: string[]) => labels.map((l) => ({ value: l.toLowerCase(), label: l }));

/** Placeholder art in two spectrum hues. */
export const art = (a: string, b: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="${a}"/><path d="M60 90A100 100 0 0 1 160 -10V90Z" fill="${b}"/></svg>`,
  )}`;
