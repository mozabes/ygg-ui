import { createContext, useContext } from 'react';

/** Messages a surrounding `<Form>` has for its fields, by control id (native checks) or by name. */
export interface FormErrors {
  byId: Record<string, string>;
  byName: Record<string, string | undefined>;
}

export const FormErrorsContext = createContext<FormErrors | null>(null);

/** `missing: false` is a control that reports its own emptiness and has been filled since the check. */
export function useFormError(id: string, name: string | undefined, missing?: boolean): string | undefined {
  const errors = useContext(FormErrorsContext);
  return (missing === false ? undefined : errors?.byId[id]) ?? (name ? errors?.byName[name] : undefined);
}
