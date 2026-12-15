/**
 * What a `<form>` submits for a control whose visible input shows something else: a label, a
 * formatted number, a half-typed tag. One hidden input per value, like a multiple `<select>`.
 */
export function HiddenValue({
  name,
  form,
  value,
  disabled,
}: {
  /** Form field name. Without one nothing is submitted. */
  name?: string;
  /** Id of the form, when the control sits outside it. */
  form?: string;
  /** What to submit. A list submits one value each. */
  value: string | string[];
  disabled?: boolean;
}) {
  if (!name) return null;
  const values = Array.isArray(value) ? value : [value];
  return values.map((v, i) => <input key={i} type="hidden" name={name} form={form} value={v} disabled={disabled} />);
}
