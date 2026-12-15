import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Checkbox } from '../checkbox/Checkbox';
import { DatePicker } from '../date-picker/DatePicker';
import { Form } from './Form';
import { FormField } from './FormField';
import { Input } from '../input/Input';
import { Button } from '../button/Button';

const meta: Meta<typeof Form> = {
  title: 'Components/Form',
  component: Form,
};
export default meta;
type Story = StoryObj<typeof Form>;

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <Form onSubmit={(e) => e.preventDefault()}>
        <FormField label="Name" required>
          <Input />
        </FormField>
        <FormField label="Email" helpText="We never share it.">
          <Input type="email" />
        </FormField>
        <FormField label="Nickname" error="That nickname is taken.">
          <Input />
        </FormField>
        <Button variant="primary" type="submit">
          Submit
        </Button>
      </Form>
    </div>
  ),
};

const saved = fn();

/** Fields are checked on submit: the messages are the browser's own, shown in each field. `errors` adds the server's. */
export const Validation: Story = {
  render: () => {
    const [errors, setErrors] = useState<Record<string, string>>({});
    return (
      <Form
        errors={errors}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          saved(Object.fromEntries(data));
          setErrors(data.get('email') === 'taken@x.io' ? { email: 'Already in use' } : {});
        }}
      >
        <Input label="Email" name="email" type="email" required />
        <DatePicker label="Starts" name="starts" required locale="en-US" />
        <Checkbox label="I agree" name="agree" required />
        <Button variant="primary" type="submit">Join</Button>
      </Form>
    );
  },
  play: async ({ canvasElement }) => {
    saved.mockClear();
    const canvas = within(canvasElement);
    const email = canvas.getByRole('textbox', { name: 'Email' });
    const starts = canvas.getByRole('button', { name: 'Starts' });
    const agree = canvas.getByRole('checkbox', { name: 'I agree' });
    const join = canvas.getByRole('button', { name: 'Join' });

    await userEvent.click(join);
    await expect(saved).not.toHaveBeenCalled();
    await expect(document.activeElement).toBe(email);
    for (const control of [email, starts, agree]) {
      await expect(control).toHaveAttribute('aria-invalid', 'true');
      await expect(control).toHaveAccessibleDescription(/\S/);
    }

    // Each message goes once its field is right, and not before.
    await userEvent.type(email, 'taken');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(email, '@x.io');
    await waitFor(() => expect(email).not.toHaveAttribute('aria-invalid'));
    await userEvent.click(agree);
    await waitFor(() => expect(agree).not.toHaveAttribute('aria-invalid'));
    await userEvent.click(starts);
    await userEvent.click(await waitFor(() => canvasElement.querySelector<HTMLElement>('[data-date][aria-current="date"]')!));
    await waitFor(() => expect(starts).not.toHaveAttribute('aria-invalid'));

    await userEvent.click(join);
    await expect(saved).toHaveBeenCalledTimes(1);
    await expect(email).toHaveAccessibleDescription('Already in use');
  },
};

export const TestFormFieldShowsOnce: Story = {
  name: 'Test: A FormField shows its message once',
  render: () => (
    <Form onSubmit={(e) => e.preventDefault()}>
      <FormField label="Name" required error="">
        <Input />
      </FormField>
      <Button type="submit">Save</Button>
    </Form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole('textbox', { name: /Name/ });
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    const message = (name as HTMLInputElement).validationMessage;
    await expect(canvas.getAllByText(message)).toHaveLength(1);
    await expect(name).toHaveAccessibleDescription(message);
  },
};
