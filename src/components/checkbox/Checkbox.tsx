import { Choice, type ChoiceProps } from '../../internal/Choice';

export type CheckboxSize = 'small' | 'medium' | 'large';
export type CheckboxProps = ChoiceProps;

/**
 * A native `<input>`. `ref`, `checked`, `defaultChecked`, `onChange` etc. go to it.
 *
 * Parts (`data-slot`): `checkbox`, `checkbox-label`, `checkbox-input`, `checkbox-help`, `checkbox-error`.
 */
export function Checkbox(props: CheckboxProps) {
  return <Choice {...props} kind="box" />;
}
