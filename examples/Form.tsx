import { useState, type FormEvent } from 'react';
import { Button, Form, Input } from '@mozabes/ygg-ui';

export function Example() {
  const [error, setError] = useState('');
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get('name') ?? '').trim();
    setError(name ? '' : 'Enter a name');
  };
  return (
    <Form onSubmit={save} noValidate>
      <Input label="Name" name="name" required error={error} />
      <Button type="submit" variant="primary">Save</Button>
    </Form>
  );
}
