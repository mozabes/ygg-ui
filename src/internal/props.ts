import type { ComponentPropsWithRef, ElementType } from 'react';

/**
 * A component's own props plus every native prop of the element it renders: `className`,
 * `style`, `ref`, `id`, `data-*`, `aria-*` and event handlers. Own props win where names clash.
 *
 * Convention, so every component behaves the same:
 * - `className` and `style` go on the component's outermost element.
 * - `ref` and the remaining native props go on the element named in `E`. For form controls
 *   that is the native control (`<input>`, `<textarea>`, ...), so `ref.current.focus()`, `name`,
 *   `autoComplete` and friends work as they would on the bare element.
 */
export type PropsOf<E extends ElementType, Own = object> = Own &
  Omit<ComponentPropsWithRef<E>, keyof Own>;
