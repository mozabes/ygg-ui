import { Choice, type ChoiceProps } from '../../internal/Choice';

export type SwitchSize = 'small' | 'medium' | 'large';
export type SwitchProps = ChoiceProps;

/** A native `<input>`. `ref`, `checked`, `defaultChecked`, `onChange` etc. go to it. */
export function Switch(props: SwitchProps) {
  return <Choice {...props} kind="switch" />;
}
