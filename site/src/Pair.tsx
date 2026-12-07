// The hero: what a person sees beside what an agent reads. Pointing at (or focusing) either side
// lights up its partner.
import { useState, type ReactNode } from 'react';
import { Button, Card, Code, Grid, Heading, Input, Progress, Stack, Switch, Text, useToast } from '@mozabes/ygg-ui';
import { entryFor } from './content';

export function Pair() {
  const [on, setOn] = useState('Input');
  const [email, setEmail] = useState('sam@example.com');
  const [canEdit, setCanEdit] = useState(true);
  const { toast } = useToast();

  const parts: { name: string; view: ReactNode; code: string }[] = [
    {
      name: 'Input',
      view: <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />,
      code: `<Input label="Email" type="email"\n  value={${JSON.stringify(email)}} />`,
    },
    {
      name: 'Switch',
      view: <Switch label="Can edit" checked={canEdit} onChange={(e) => setCanEdit(e.target.checked)} />,
      code: `<Switch label="Can edit"\n  checked={${canEdit}} />`,
    },
    {
      name: 'Progress',
      view: <Progress value={canEdit ? 68 : 54} label="Seats used" showValue />,
      code: `<Progress value={${canEdit ? 68 : 54}}\n  label="Seats used" showValue />`,
    },
    {
      name: 'Button',
      view: (
        <Button variant="primary" onClick={() => toast({ title: `Invite sent to ${email}`, variant: 'success' })}>
          Send invite
        </Button>
      ),
      code: `<Button variant="primary">\n  Send invite\n</Button>`,
    },
  ];

  const point = (name: string) => ({ 'data-on': on === name || undefined, onPointerEnter: () => setOn(name), onFocus: () => setOn(name) });

  return (
    <Grid minColumnWidth="30rem" gap="large">
      <Card>
        <Stack gap="small">
          <Heading level={2} size="medium" className="who" data-side="people">What you see</Heading>
          {parts.map((p) => (
            <Stack key={p.name} padding="small" className="part" {...point(p.name)}>
              {p.view}
            </Stack>
          ))}
        </Stack>
      </Card>
      <Card>
        <Stack gap="small">
          <Heading level={2} size="medium" className="who" data-side="agents">What your agent reads</Heading>
          {parts.map((p) => (
            <Stack key={p.name} className="part" tabIndex={0} aria-label={`${p.name} source`} {...point(p.name)}>
              <Code block language="tsx">{p.code}</Code>
            </Stack>
          ))}
          <Text size="small" tone="muted" className="indexLine">
            <Code>COMPONENTS.md</Code> {entryFor(on).replace(/`/g, '')}
          </Text>
        </Stack>
      </Card>
    </Grid>
  );
}
