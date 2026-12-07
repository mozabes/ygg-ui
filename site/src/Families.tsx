// Five colour blocks, one per family, each holding live components painted in its hue.
import type { CSSProperties, ReactNode } from 'react';
import {
  accentVars, Avatar, AvatarGroup, Button, Card, Grid, Heading, Link, Progress, Stack, Stat, StatGroup, Switch, Input, Tabs, Text,
  Pagination, Tag, ToggleGroup, useToast,
} from '@mozabes/ygg-ui';
import { type Hue } from './content';

/** The bright hex of each hue, for painting a subtree's fills with the colour itself. */
export const BRIGHT: Record<Hue, string> = { coral: '#ff5d73', amber: '#ffc53d', mint: '#7be0a0', sky: '#4cc9f0', violet: '#b18cff' };

const painted = (hue: Hue) =>
  ({
    ...accentVars(BRIGHT[hue]),
    '--ygg-fill-primary': BRIGHT[hue],
    '--ygg-fill-primary-hover': `color-mix(in oklch, ${BRIGHT[hue]} 85%, white)`,
    '--ygg-fill-primary-active': `color-mix(in oklch, ${BRIGHT[hue]} 85%, black)`,
    '--ygg-fill-primary-label': 'var(--ygg-solid-label)',
    // The demo sits on the page colour inside its block of hue.
    '--ygg-card-background': 'var(--ygg-body-background-color)',
    '--ygg-card-body-padding': 'var(--ygg-spacing-large)',
    '--ygg-card-shadow': 'none',
    borderWidth: 0,
    color: 'var(--ygg-body-color)',
  }) as CSSProperties;

const BLOCK = { '--ygg-card-body-padding': 'var(--ygg-spacing-x-large)' } as CSSProperties;

function Block({ hue, title, blurb, children }: { hue: Hue; title: string; blurb: string; children: ReactNode }) {
  return (
    <Card variant="solid" hue={hue} style={BLOCK}>
      <Stack gap="large" className="fillHeight">
        <Stack gap="2xSmall">
          <Heading level={3} size="2xLarge">{title}</Heading>
          <Text weight="medium">{blurb}</Text>
        </Stack>
        <Card className="ygg-theme-dark ygg-accent stage" style={painted(hue)}>
          <Stack gap="medium">{children}</Stack>
        </Card>
      </Stack>
    </Card>
  );
}

export function Families() {
  const { toast } = useToast();
  return (
    <Stack gap="large">
      <Grid minColumnWidth="19rem" gap="large">
        <Block hue="coral" title="Actions" blurb="Buttons, toggles and toolbars.">
          <Stack direction="row" gap="small" wrap>
            <Button variant="primary" onClick={() => toast({ title: 'Published', variant: 'success' })}>Publish</Button>
            <Button>Preview</Button>
          </Stack>
          <ToggleGroup aria-label="Align text" defaultValue="left" options={[{ value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' }]} />
        </Block>
        <Block hue="amber" title="Forms" blurb="Native inputs underneath, from text to date ranges.">
          <Input label="Team name" defaultValue="Falcons" />
          <Switch label="Send reminders" defaultChecked />
        </Block>
        <Block hue="mint" title="Data" blurb="Tables, stats, timelines and avatars.">
          <StatGroup divided><Stat label="Won" value={8} /><Stat label="Drawn" value={2} /><Stat label="Lost" value={1} /></StatGroup>
          <Progress value={72} label="Season" />
          <AvatarGroup><Avatar initials="AK" label="A K" /><Avatar initials="JR" label="J R" /><Avatar initials="MS" label="M S" /></AvatarGroup>
        </Block>
      </Grid>
      <Grid minColumnWidth="28rem" gap="large">
        <Block hue="sky" title="Overlays" blurb="Dialogs, drawers, menus and toasts that nothing clips.">
          <Stack direction="row" gap="small" wrap>
            <Button variant="primary" onClick={() => toast({ title: 'Saved', variant: 'success' })}>Show a toast</Button>
            <Button href="/components">See them all</Button>
          </Stack>
          <Stack direction="row" gap="xSmall" wrap><Tag variant="success">Passing</Tag><Tag variant="warning">In review</Tag><Tag variant="danger">Blocked</Tag></Stack>
        </Block>
        <Block hue="violet" title="Navigation" blurb="Tabs, sidebars, rails and pagination that follow your router.">
          <Tabs variant="pill" fill label="Example tabs" tabs={[{ value: 'a', label: 'Schedule' }, { value: 'b', label: 'Roster' }, { value: 'c', label: 'Stats' }]} />
          <Pagination total={50} pageSize={10} defaultPage={2} />
          <Link href="/components">See every component</Link>
        </Block>
      </Grid>
    </Stack>
  );
}
