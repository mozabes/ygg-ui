export type ClassValue = string | false | null | undefined | 0;

/**
 * Joins class names, skipping falsy values. Precedence between classes that touch the same CSS
 * property is decided by the `@layer` each rule lives in (see src/index.css), not by argument
 * order. This only decides which classes apply.
 */
export function cx(...classes: ClassValue[]): string {
  let out = '';
  for (const c of classes) {
    if (c) out = out ? `${out} ${c}` : c;
  }
  return out;
}
