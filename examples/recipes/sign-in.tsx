// Centred sign-in form with validation and a pending state.
// App root: import '@mozabes/ygg-ui/styles';
import { useState, type FormEvent } from 'react';
import { Alert, Button, Card, Container, Form, Heading, Input, Link, PasswordInput, Stack, Text } from '@mozabes/ygg-ui';

export function SignInPage({ signIn }: { signIn: (email: string, password: string) => Promise<void> }) {
  const [refused, setRefused] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setRefused(false);
    setBusy(true);
    try {
      await signIn(String(data.get('email')), String(data.get('password')));
    } catch {
      setRefused(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main>
      <Container size="xSmall">
        <Stack gap="large" padding="xLarge">
          <Stack align="center"><Heading level={1}>Sign in</Heading></Stack>
          {refused && <Alert variant="danger">That email and password don’t match.</Alert>}
          <Card>
            {/* Form checks `required` and the email before it submits, and shows what is wrong in the field. */}
            <Form onSubmit={submit}>
              <Input label="Email" name="email" type="email" autoComplete="email" required />
              <PasswordInput label="Password" name="password" autoComplete="current-password" required />
              <Button type="submit" variant="primary" loading={busy}>Sign in</Button>
            </Form>
          </Card>
          <Text align="center" size="small">New here? <Link href="/sign-up">Create an account</Link></Text>
        </Stack>
      </Container>
    </main>
  );
}
