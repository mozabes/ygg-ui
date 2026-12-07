// App frame (rail on desktop, tab bar on phones) with stats, a list, meters and a two-column layout.
// App root: import '@mozabes/ygg-ui/styles'; wrap in <LinkProvider> with your router's link.
import {
  AppShell, CalendarIcon, Card, FormatDate, Grid, Heading, HomeIcon, PageHeader, Progress, Row, RowList, Stack, Stat,
  StatGroup, Tag, Timeline, UsersIcon,
} from '@mozabes/ygg-ui';

const NAV = [
  { label: 'Home', icon: <HomeIcon />, href: '/', end: true },
  { label: 'Schedule', icon: <CalendarIcon />, href: '/schedule' },
  { label: 'Team', icon: <UsersIcon />, href: '/team', badge: 3 },
];

export function DashboardPage() {
  return (
    // AppShell's <main> is already padded: put a Stack straight inside it.
    <AppShell nav={NAV}>
      <Stack gap="large">
        <PageHeader title="Falcons" subtitle="Spring season" />
        <StatGroup divided>
          <Stat label="Won" value={8} />
          <Stat label="Drawn" value={2} />
          <Stat label="Lost" value={1} />
        </StatGroup>
        {/* Columns that stack on a phone, with no CSS of your own. */}
        <Grid minColumnWidth="22rem" gap="large">
          <Card header={<Heading level={2} size="large">Next games</Heading>}>
            <RowList>
              <Row padded={false} end={<Tag variant="success">Going</Tag>}>
                Otters, <FormatDate value="2026-05-09" />
              </Row>
              <Row padded={false} end={<Tag variant="warning">Maybe</Tag>}>
                Herons, <FormatDate value="2026-05-16" />
              </Row>
            </RowList>
          </Card>
          <Card header={<Heading level={2} size="large">Attendance</Heading>}>
            <Stack gap="small">
              <Progress label="Ana" value={92} layout="inline" labelWidth="5rem" showValue />
              <Progress label="Jo" value={64} layout="inline" labelWidth="5rem" showValue />
            </Stack>
          </Card>
        </Grid>
        <Timeline items={[{ title: 'Lineup posted', time: '2h ago', variant: 'success' }, { title: 'Field changed to North 2', time: 'Yesterday', variant: 'warning' }]} />
      </Stack>
    </AppShell>
  );
}
