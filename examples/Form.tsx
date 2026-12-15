import { useState } from 'react';
import { Button, Form, Input, NumberInput } from '@mozabes/ygg-ui';

/**
 * Required, type, min/max and pattern are checked for you: the submit stops, each message shows in its
 * own field, and the first one gets the focus. `errors` is for what only the server can know.
 */
export function Example() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <Form
      errors={errors}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setErrors(data.get('email') === 'taken@example.com' ? { email: 'That address already has an account' } : {});
      }}
    >
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <NumberInput label="Shirt number" name="number" min={1} max={99} nullable />
      <Button type="submit" variant="primary">Save</Button>
    </Form>
  );
}
