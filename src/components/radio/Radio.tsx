import { Choice, type ChoiceProps } from '../../internal/Choice';

export type RadioSize = 'small' | 'medium' | 'large';
export type RadioProps = ChoiceProps;

/**
 * A native `<input>`. `ref`, `checked`, `defaultChecked`, `onChange` etc. go to it.
 *
 * Parts (`data-slot`): `radio`, `radio-label`, `radio-input`, `radio-help`, `radio-error`.
 */
export function Radio(props: RadioProps) {
  return <Choice {...props} kind="radio" />;
}
