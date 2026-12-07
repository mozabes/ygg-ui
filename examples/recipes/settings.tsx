// Settings in tabs: a validated profile form, switches, and a confirmed destructive action.
// App root: import '@mozabes/ygg-ui/styles'; wrap in <ToastProvider>.
import { useState, type FormEvent } from 'react';
import {
  AlertDialog, Button, Card, Container, Fieldset, Form, Input, PageHeader, RadioGroup, Stack, Switch, Tabs, Text, Textarea,
  useToast,
} from '@mozabes/ygg-ui';

export function SettingsPage({ leave }: { leave: () => void }) {
  const { toast } = useToast();
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(false);

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get('name') ?? '').trim();
    setError(name ? '' : 'Enter your name');
    if (name) toast({ title: 'Profile saved', variant: 'success' });
  };

  const profile = (
    <Card>
      <Form onSubmit={save} noValidate>
        <Input label="Name" name="name" defaultValue="Sam Poe" error={error} />
        <Textarea label="About" name="about" maxLength={160} showCount />
        <Button type="submit" variant="primary">Save profile</Button>
      </Form>
    </Card>
  );
  const notifications = (
    <Card>
      <Stack gap="medium">
        <Switch label="Game reminders" defaultChecked />
        <Switch label="New messages" />
        {/* A group's `label` is read aloud only; Fieldset shows it. */}
        <Fieldset legend="Digest">
          <RadioGroup label="Digest" defaultValue="weekly" options={[{ value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }, { value: 'never', label: 'Never' }]} />
        </Fieldset>
      </Stack>
    </Card>
  );
  const account = (
    <Card>
      <Stack gap="medium" align="start">
        <Text>Leaving removes you from the team.</Text>
        <Button variant="danger" onClick={() => setLeaving(true)}>Leave club</Button>
      </Stack>
    </Card>
  );

  return (
    <main>
      <Container size="small">
        <Stack gap="large" padding="large">
          <PageHeader back={{ label: 'Home', href: '/' }} title="Settings" />
          <Tabs
            label="Settings sections"
            tabs={[
              { value: 'profile', label: 'Profile', content: profile },
              { value: 'notifications', label: 'Notifications', content: notifications },
              { value: 'account', label: 'Account', content: account },
            ]}
          />
        </Stack>
        <AlertDialog
          open={leaving}
          label="Leave the club?"
          description="You’ll need a new invite to come back."
          confirmLabel="Leave club"
          variant="danger"
          onConfirm={() => { setLeaving(false); leave(); }}
          onCancel={() => setLeaving(false)}
        />
      </Container>
    </main>
  );
}
