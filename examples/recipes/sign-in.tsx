// Centred sign-in form with validation and a pending state.
// App root: import '@mozabes/ygg-ui/styles';
import { useState, type FormEvent } from 'react';
import { Alert, Button, Card, Container, Form, Heading, Input, Link, PasswordInput, Stack, Text } from '@mozabes/ygg-ui';

export function SignInPage({ signIn }: { signIn: (email: string, password: string) => Promise<void> }) {
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '').trim();
    const password = String(data.get('password') ?? '');
    const found = {
      email: email.includes('@') ? undefined : 'Enter your email address',
      password: password ? undefined : 'Enter your password',
    };
    setErrors(found);
    if (found.email || found.password) return;
    setBusy(true);
    try {
      await signIn(email, password);
    } catch {
      setErrors({ form: 'That email and password don’t match.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main>
      <Container size="xSmall">
        <Stack gap="large" padding="xLarge">
          <Stack align="center"><Heading level={1}>Sign in</Heading></Stack>
          {errors.form && <Alert variant="danger">{errors.form}</Alert>}
          <Card>
            <Form onSubmit={submit} noValidate>
              <Input label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
              <PasswordInput label="Password" name="password" autoComplete="current-password" error={errors.password} />
              <Button type="submit" variant="primary" loading={busy}>Sign in</Button>
            </Form>
          </Card>
          <Text align="center" size="small">New here? <Link href="/sign-up">Create an account</Link></Text>
        </Stack>
      </Container>
    </main>
  );
}
