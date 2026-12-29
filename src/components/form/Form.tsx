import { useMemo, useState, type FormEvent } from 'react';
import { cx } from '../../internal/cx';
import { FormErrorsContext } from '../../internal/formErrors';
import type { PropsOf } from '../../internal/props';
import styles from './Form.module.css';

export type FormProps = PropsOf<
  'form',
  {
    /** Messages by field `name`, e.g. what the server said: `{ email: 'Already in use' }`. Yours to clear. */
    errors?: Record<string, string | undefined>;
    /** Called once every field passes. Read values with `new FormData(event.currentTarget)`. */
    onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
    /** Skip the checks: `onSubmit` is always called and you show each field's `error` yourself. */
    noValidate?: boolean;
  }
>;

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLButtonElement;

/** The browser's own "fill in this field" wording, in the reader's language. */
function requiredMessage() {
  const probe = document.createElement('input');
  probe.required = true;
  return probe.validationMessage || 'Fill in this field';
}

/** What is wrong with a control, if anything. Custom ones (a date button) say so with `data-ygg-missing`. */
function problem(el: Control): string | undefined {
  if (el.matches(':disabled')) return undefined;
  if (el.dataset.yggMissing !== undefined) return requiredMessage();
  return el.willValidate && !el.validity.valid ? el.validationMessage : undefined;
}

const controlsOf = (form: HTMLFormElement) => Array.from(form.elements).filter((el): el is Control => 'validity' in el && !(el instanceof HTMLFieldSetElement));

/**
 * A `<form>` that lays fields out with consistent vertical rhythm and checks them on submit:
 * `required`, `type="email"`, `min`, `pattern` and the rest. A field that fails shows the message as
 * its `error`, the first one gets focus, and `onSubmit` is not called. The message goes away once
 * the field is right. Buttons with `formNoValidate` skip it.
 */
export function Form({ className, noValidate = false, errors, onSubmit, onInput, onReset, children, ...rest }: FormProps) {
  const [byId, setById] = useState<Record<string, string>>({});
  const context = useMemo(() => ({ byId, byName: errors ?? {} }), [byId, errors]);

  return (
    <form
      data-slot="form"
      {...rest}
      // The browser's own bubbles stay off; the messages go in the fields.
      noValidate
      className={cx(styles.form, className)}
      onSubmit={(e) => {
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null | undefined;
        // A dialog inside this form can hold its own: React bubbles its submit through here.
        if (!noValidate && !submitter?.formNoValidate && e.target === e.currentTarget) {
          const failing = controlsOf(e.currentTarget).flatMap((el) => {
            const message = problem(el);
            return message ? [{ el, message }] : [];
          });
          setById(Object.fromEntries(failing.filter(({ el }) => el.id).map(({ el, message }) => [el.id, message])));
          if (failing.length) {
            e.preventDefault();
            const { el } = failing[0];
            el.focus();
            // A bare native control has nowhere to show the message, so the browser does.
            if (el.dataset.yggField === undefined) el.reportValidity();
            return;
          }
        }
        onSubmit?.(e);
      }}
      onInput={(e) => {
        onInput?.(e);
        const el = e.target as Control;
        if (!byId[el.id]) return;
        // Read again after the field has re-rendered with the new value.
        requestAnimationFrame(() => {
          const message = problem(el);
          setById(({ [el.id]: _old, ...others }) => (message ? { ...others, [el.id]: message } : others));
        });
      }}
      onReset={(e) => {
        onReset?.(e);
        setById({});
      }}
    >
      <FormErrorsContext.Provider value={context}>{children}</FormErrorsContext.Provider>
    </form>
  );
}
