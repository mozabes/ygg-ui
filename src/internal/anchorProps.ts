import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

/** Native props of a `<button>` component rendered as a link, without the ones an `<a>` has no use for. */
export function anchorProps(rest: ButtonHTMLAttributes<HTMLButtonElement>): AnchorHTMLAttributes<HTMLAnchorElement> {
  const {
    form: _f, formAction: _fa, formEncType: _fe, formMethod: _fm, formNoValidate: _fn, formTarget: _ft,
    name: _n, value: _v, type: _t, popoverTarget: _pt, popoverTargetAction: _pa, ...anchor
  } = rest;
  return anchor as unknown as AnchorHTMLAttributes<HTMLAnchorElement>;
}
