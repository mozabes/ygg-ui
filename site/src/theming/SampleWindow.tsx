// A small app made of ygg-ui, so a change to a token shows up everywhere it is used.
import {
  Alert, Avatar, Button, Card, Checkbox, Code, Dialog, Dropdown, Heading, Input, Link, Menu, MenuItem, Progress, Range,
  Select, SimpleTable, Stack, Stat, StatGroup, Switch, Tabs, Tag, Text,
} from '@mozabes/ygg-ui';
import { useState, type CSSProperties } from 'react';
import { FONTS, LIBRARY_BASE, tokensFor, type Settings } from './settings';

export function SampleWindow({ settings }: { settings: Settings }) {
  const [dialog, setDialog] = useState(false);
  return (
    <div className={`ygg-theme-${settings.mode} ygg-accent window`} style={{ ...LIBRARY_BASE, ...(settings.heading === settings.body && { '--ygg-font-display': FONTS[settings.heading] }), ...tokensFor(settings) } as CSSProperties}>
      <div className="titleBar" aria-hidden="true"><i /><i /><i /></div>
      <Stack gap="large" padding="large">
        <Stack direction="row" gap="medium" align="center" justify="between" wrap>
          <Stack direction="row" gap="small" align="center">
            <Avatar label="Falcons" />
            <Stack gap="none">
              <Heading level={3} size="xLarge">Falcons</Heading>
              <Text size="small" tone="muted">Under 7s, spring season</Text>
            </Stack>
          </Stack>
          <Stack direction="row" gap="small">
            <Dropdown trigger={<Button caret>More</Button>}>
              <Menu><MenuItem>Export roster</MenuItem><MenuItem>Archive season</MenuItem></Menu>
            </Dropdown>
            <Button variant="primary" onClick={() => setDialog(true)}>Add player</Button>
          </Stack>
        </Stack>
        <Tabs label="Sample sections" tabs={[{ value: 'o', label: 'Overview' }, { value: 'r', label: 'Roster' }, { value: 's', label: 'Settings' }]} />
        <StatGroup divided><Stat label="Won" value={8} /><Stat label="Drawn" value={2} /><Stat label="Lost" value={1} /></StatGroup>
        <Alert variant="warning" title="Two replies missing">Saturday’s game is not confirmed yet.</Alert>
        <Card header={<Heading level={4} size="medium">Next game</Heading>}>
          <Stack gap="medium">
            <Input label="Opponent" defaultValue="Otters" />
            <Select label="Field"><option>North 2</option><option>South 1</option></Select>
            <Range label="Minutes per half" defaultValue={25} min={10} max={45} />
            <Stack direction="row" gap="large" wrap><Switch label="Reminders" defaultChecked /><Checkbox label="Home game" defaultChecked /></Stack>
            <Stack direction="row" gap="small" wrap><Button variant="primary">Save game</Button><Button>Cancel</Button><Button variant="danger">Delete</Button></Stack>
          </Stack>
        </Card>
        <SimpleTable>
          <thead><tr><th>Player</th><th>Status</th><th data-align="end">Goals</th></tr></thead>
          <tbody>
            <tr><td>Ana Kim</td><td><Tag variant="success">Going</Tag></td><td data-align="end">7</td></tr>
            <tr><td>Jo Reyes</td><td><Tag variant="warning">Maybe</Tag></td><td data-align="end">3</td></tr>
            <tr><td>Mo Sato</td><td><Tag variant="danger">Out</Tag></td><td data-align="end">5</td></tr>
          </tbody>
        </SimpleTable>
        <Progress value={64} label="Season played" />
        <Text size="small">Need the <Link href="#guide">styling guide</Link>? Or <Code>--ygg-*</Code> it yourself.</Text>
      </Stack>
      <Dialog open={dialog} onClose={() => setDialog(false)} label="Add player" footer={<Button variant="primary" onClick={() => setDialog(false)}>Add player</Button>}>
        <Input label="Name" placeholder="Sam Poe" />
      </Dialog>
    </div>
  );
}
