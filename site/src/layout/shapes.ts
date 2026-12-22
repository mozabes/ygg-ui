// The page shapes, live and as code, from the files `ygg-ui layout <name>` prints.
import type { JSX } from 'react';

const modules = import.meta.glob<Record<string, () => JSX.Element>>('../../../examples/layouts/*.tsx', { eager: true });
const sources = import.meta.glob<string>('../../../examples/layouts/*.tsx', { eager: true, query: '?raw', import: 'default' });

export const SHAPES = Object.entries(sources).map(([file, code]) => {
  const [comment, ...rest] = code.split('\n');
  return {
    name: file.replace(/^.*\/|\.tsx$/g, ''),
    what: comment.replace(/^\/\/ */, ''),
    code: rest.join('\n').trim(),
    Shape: Object.values(modules[file])[0],
  };
});
