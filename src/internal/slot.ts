/**
 * `data-slot` names are public API: apps and agents target them, so renaming or removing one is a
 * breaking change. `<component>` on the element that takes `className`, `<component>-<part>` inside.
 * Without a component name (a shared internal used by something not yet named) nothing is emitted.
 */
export function slot(component: string | undefined, part?: string): string | undefined {
  if (!component) return undefined;
  return part ? `${component}-${part}` : component;
}
