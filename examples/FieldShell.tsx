import { FieldShell, useFieldIds, type FieldProps, type PropsOf } from '@mozabes/ygg-ui';

type MonthInputProps = PropsOf<'input', FieldProps>;

/** A field of your own: the label, help, error and `Form` messages work as in every other field. */
export function MonthInput({ label, helpText, error, required, disabled, id, name, className, style, ...rest }: MonthInputProps) {
  const field = useFieldIds({ id, name, helpText, error });
  return (
    <FieldShell {...field} label={label} required={required} disabled={disabled} className={className} style={style}>
      <input /* ygg-allow: the point of the example */ type="month" {...rest} {...field.controlAria} name={name} required={required} disabled={disabled} />
    </FieldShell>
  );
}

export function Example() {
  return <MonthInput label="Season start" name="start" helpText="The month of the first game." required />;
}
