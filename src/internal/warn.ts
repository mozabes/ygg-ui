declare const process: { env: { NODE_ENV?: string } };

// Bundlers replace `process.env.NODE_ENV`. With no bundler there is no `process`: stay quiet.
const isDev = (() => {
  try {
    return process.env.NODE_ENV !== 'production';
  } catch {
    return false;
  }
})();

const said = new Set<string>();

/**
 * A development-only console warning, once per message. Say what is wrong, what it causes, and what
 * to write instead: the reader is often an agent that sees only the console.
 */
export function warn(component: string, problem: string) {
  if (!isDev) return;
  const message = `ygg-ui ${component}: ${problem} (npx ygg-ui docs ${component})`;
  if (said.has(message)) return;
  said.add(message);
  console.warn(message);
}

/** The values that appear more than once, for "keys must be unique" warnings. */
export function duplicates<T>(values: T[]): T[] {
  const seen = new Set<T>();
  const twice = new Set<T>();
  for (const v of values) (seen.has(v) ? twice : seen).add(v);
  return [...twice];
}
