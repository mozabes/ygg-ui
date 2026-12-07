// Everything the site says about components comes from the files agents read, so they can't drift.
import componentsMd from '../../COMPONENTS.md?raw';

import type { Hue } from '@mozabes/ygg-ui';

export type { Hue };

/** The spectrum rule: one hue per family of components. Other groups stay neutral. */
export const FAMILIES: { name: string; hue: Hue }[] = [
  { name: 'Actions', hue: 'coral' },
  { name: 'Forms', hue: 'amber' },
  { name: 'Data', hue: 'mint' },
  { name: 'Overlays', hue: 'sky' },
  { name: 'Navigation', hue: 'violet' },
];

const index = componentsMd.split('\n## Index\n')[1].split('\n## ')[0];
const LINES = index.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).replace(/\*\*/g, ''));

/** The index line that introduces `name`. */
export const entryFor = (name: string) => LINES.find((l) => new RegExp(`(^|[ ,])${name}\\b`).test(l.split(' — ')[0])) ?? '';

export const REPO = 'https://github.com/mozabes/ygg-ui';
export const INSTALL = 'npm install @mozabes/ygg-ui';
