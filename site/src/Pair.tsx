// The hero: what a person sees beside what an agent reads. Pointing at (or focusing) either side
// lights up its partner.
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Button, Card, Code, Grid, Heading, Input, Progress, Stack, Swatch, Switch, Text, useToast } from '@mozabes/ygg-ui';
import { entryFor } from './content';

const PART = { '--ygg-card-body-padding': 'var(--ygg-spacing-x-small)' } as CSSProperties;
const SOURCE = { '--ygg-card-body-padding': '0' } as CSSProperties;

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

  const point = (name: string) =>
    ({ variant: 'ghost', hue: 'sky', selected: on === name, style: PART, onPointerEnter: () => setOn(name), onFocus: () => setOn(name) }) as const;

  return (
    <Grid minColumnWidth="30rem" gap="large">
      <Card>
        <Stack gap="small">
          <Heading level={2} size="large"><Swatch hue="amber" /> What you see</Heading>
          {parts.map((p) => (
            <Card key={p.name} {...point(p.name)}>
              <Stack>{p.view}</Stack>
            </Card>
          ))}
        </Stack>
      </Card>
      <Card>
        <Stack gap="small">
          <Heading level={2} size="large"><Swatch hue="sky" /> What your agent reads</Heading>
          {parts.map((p) => (
            <Card key={p.name} tabIndex={0} role="group" aria-label={`${p.name} source`} {...point(p.name)} style={SOURCE}>
              <Code block language="tsx">{p.code}</Code>
            </Card>
          ))}
          <Text size="small" tone="muted" style={{ minHeight: '6em' }}>
            <Code>COMPONENTS.md</Code> {entryFor(on).replace(/`/g, '')}
          </Text>
        </Stack>
      </Card>
    </Grid>
  );
}
