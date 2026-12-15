import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Button, FieldShell, Form, Stack, useFieldIds, usePopover, useRovingFocus, type FieldProps, type PropsOf } from '../ygg';

/** Components an app could write, from the same parts as ygg-ui's own. `examples/` has the same code. */
const meta: Meta = { title: 'Foundations/Extending' };
export default meta;

/** A control ygg-ui doesn't have, with the panel behaviour of the ones it does. */
function TableSize() {
  const [size, setSize] = useState('3 × 3');
  const { triggerProps, panelProps, setOpen } = usePopover({ placement: 'bottom-start' });
  return (
    <>
      <Button {...triggerProps} aria-haspopup="dialog">Table size: {size}</Button>
      <div {...panelProps} role="dialog" aria-label="Table size">
        <Stack direction="row" gap="small" padding="medium">
          {['2 × 2', '3 × 3', '4 × 4'].map((option) => (
            <Button key={option} onClick={() => { setSize(option); setOpen(false); }}>{option}</Button>
          ))}
        </Stack>
      </div>
    </>
  );
}

type MonthInputProps = PropsOf<'input', FieldProps>;

/** A field of your own: the label, help, error and `Form` messages work as in every other field. */
function MonthInput({ label, helpText, error, required, disabled, id, name, className, style, ...rest }: MonthInputProps) {
  const field = useFieldIds({ id, name, helpText, error });
  return (
    <FieldShell {...field} label={label} required={required} disabled={disabled} className={className} style={style}>
      <input type="month" {...rest} {...field.controlAria} name={name} required={required} disabled={disabled} />
    </FieldShell>
  );
}

const FACES = ['Happy', 'Calm', 'Tired'];

/** One Tab stop for the group; the arrow keys move inside it. */
function Mood() {
  const [mood, setMood] = useState(FACES[0]);
  const onKeyDown = useRovingFocus({ itemSelector: '[role="radio"]', orientation: 'horizontal', rovingTabIndex: true });
  return (
    <Stack direction="row" gap="small" role="radiogroup" aria-label="Mood" onKeyDown={onKeyDown}>
      {FACES.map((face) => (
        <Button key={face} role="radio" aria-checked={face === mood} tabIndex={face === mood ? 0 : -1} onFocus={() => setMood(face)} onClick={() => setMood(face)}>
          {face}
        </Button>
      ))}
    </Stack>
  );
}

export const OwnPopover: StoryObj = {
  render: () => <TableSize />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /Table size/ });
    await userEvent.click(trigger);
    const panel = await canvas.findByRole('dialog', { name: 'Table size' });
    const below = panel.getBoundingClientRect().top - trigger.getBoundingClientRect().bottom;
    await waitFor(() => expect(below).toBeGreaterThanOrEqual(0));
    await userEvent.click(canvas.getByRole('button', { name: '4 × 4' }));
    expect(trigger).toHaveTextContent('4 × 4');
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
  },
};

export const OwnField: StoryObj = {
  render: () => (
    <Form onSubmit={(e) => e.preventDefault()}>
      <MonthInput label="Season start" name="start" required />
      <Button type="submit">Save</Button>
    </Form>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    const input = canvas.getByLabelText(/Season start/);
    await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
    expect(input).toHaveAccessibleDescription();
  },
};

export const OwnKeyboardGroup: StoryObj = {
  render: () => <Mood />,
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(canvas.getByRole('radio', { name: 'Calm' })).toBeChecked();
    expect(canvas.getByRole('radio', { name: 'Calm' })).toHaveFocus();
  },
};
