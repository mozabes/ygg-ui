import {
  AppShell, AspectRatio, Blockquote, Button, Card, Code, Collapsible, Container, Divider, Eyebrow, FeatureCard,
  FocusTrap, FormatBytes, FormatDate, FormatNumber, Grid, Heading, Hero, Highlight, HomeIcon, Icon, Input, Kbd, Link,
  DragHandle, List, PageHeader, RelativeTime, Row, RowList, ScrollArea, Section, SiteFooter, Splitter, Stack,
  StarIcon, Swatch, Text, WindowFrame,
  UsersIcon, VisuallyHidden, HeartIcon, BellIcon, CalendarIcon, SearchIcon,
} from '@mozabes/ygg-ui';
import { useState } from 'react';
import type { Demo } from './shared';

const Box = ({ children }: { children: string }) => <Card variant="dashed" className="fillHeight"><Text size="small" align="center">{children}</Text></Card>;

function Folds() {
  const [open, setOpen] = useState(true);
  return (
    <Stack gap="small">
      <Button onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'} details</Button>
      <Collapsible open={open}><Text>It animates its height.</Text></Collapsible>
    </Stack>
  );
}

export const LAYOUT: Demo[] = [
  { id: 'app-shell', name: 'AppShell', wide: true, render: () => <ScrollArea height="18rem" aria-label="AppShell demo"><AppShell style={{ minHeight: '18rem' }} header={<PageHeader title="Falcons" size="large" />} nav={[{ label: 'Home', icon: <HomeIcon />, active: true }, { label: 'Team', icon: <UsersIcon /> }]}><Text>Header, navigation and main, in one frame.</Text></AppShell></ScrollArea> },
  { id: 'page-header', name: 'PageHeader', wide: true, render: () => <PageHeader back={{ label: 'Teams', href: '#teams' }} title="Falcons" subtitle="Under 7s" actions={<Button variant="primary">Add game</Button>} size="xLarge" level={3} /> },
  { id: 'container', name: 'Container', render: () => <Container size="xSmall"><Box>A centred reading column</Box></Container> },
  { id: 'stack', name: 'Stack', render: () => <Stack direction="row" gap="small"><Box>One</Box><Box>Two</Box><Box>Three</Box></Stack> },
  { id: 'grid', name: 'Grid', render: () => <Grid columns={3} gap="small">{['1', '2', '3', '4', '5', '6'].map((n) => <Box key={n}>{n}</Box>)}</Grid> },
  { id: 'drag-handle', name: 'DragHandle', render: () => <Stack gap="small"><Row card end={<DragHandle label="Move Dune" />}>Dune</Row><Row card dragging end={<DragHandle label="Move Emma" />}>Emma</Row></Stack> },
  { id: 'row', name: 'Row', render: () => <RowList><Row start={<StarIcon />} end="7">Ana Kim</Row><Row start={<StarIcon />} end="5">Mo Sato</Row></RowList> },
  { id: 'card', name: 'Card', render: () => <Card header="Saturday" footer={<Button size="small">RSVP</Button>}>Falcons v Otters</Card> },
  { id: 'list', name: 'List', render: () => <List items={['Boots', 'Shin guards', 'Water']} /> },
  { id: 'window-frame', name: 'WindowFrame', render: () => <WindowFrame title="falcons.app"><Stack padding="medium"><Text>A mock window around a demo.</Text></Stack></WindowFrame> },
  { id: 'aspect-ratio', name: 'AspectRatio', render: () => <AspectRatio ratio={16 / 9}><Box>16 : 9</Box></AspectRatio> },
  { id: 'divider', name: 'Divider', render: () => <Stack gap="none"><Text>Above</Text><Divider /><Text>Below</Text></Stack> },
  { id: 'splitter', name: 'Splitter', render: () => <Splitter style={{ height: '8rem' }}><Box>Drag</Box><Box>the handle</Box></Splitter> },
  { id: 'scroll-area', name: 'ScrollArea', render: () => <ScrollArea height="8rem">{Array.from({ length: 12 }, (_, i) => <Text key={i}>Line {i + 1}</Text>)}</ScrollArea> },
  { id: 'collapsible', name: 'Collapsible', render: () => <Folds /> },
  { id: 'affix', name: 'Affix', render: () => <Text tone="muted">Pins its children to the top of the window once the page scrolls past an offset. Not shown live, so it doesn’t cover this page.</Text> },
];

export const TYPE: Demo[] = [
  { id: 'typography', name: 'Heading and Text', render: () => <Stack gap="xSmall"><Heading level={3}>A heading</Heading><Text>Body text.</Text><Text size="small" tone="muted">Small and muted.</Text><Text><Kbd>⌘</Kbd> <Kbd>K</Kbd></Text><Highlight query="agent">Readable by an agent.</Highlight><Blockquote attribution="The coach">Pass early.</Blockquote></Stack> },
  { id: 'code', name: 'Code', render: () => <Code block language="ts" copyable>{`const goals = 3; // not bad`}</Code> },
  { id: 'link', name: 'Link', render: () => <Stack gap="xSmall"><Link href="#link">A link</Link><Link href="https://react.dev" external>An external link</Link></Stack> },
  { id: 'icon', name: 'Icon', render: () => <Stack direction="row" gap="medium" wrap style={{ fontSize: '1.5rem' }}><HomeIcon /><StarIcon /><HeartIcon /><BellIcon /><CalendarIcon /><UsersIcon /><SearchIcon /><Icon label="Custom"><circle cx="12" cy="12" r="9" /></Icon></Stack> },
  { id: 'format', name: 'Format', render: () => <Stack gap="xSmall"><Text><FormatNumber value={1234567} /></Text><Text><FormatDate value="2026-05-09T12:00:00" dateStyle="long" /></Text><Text><FormatBytes value={1536000} /></Text><Text><RelativeTime value={Date.now() - 3 * 3600e3} /></Text></Stack> },
];

export const PAGE: Demo[] = [
  { id: 'hero', name: 'Hero', wide: true, render: () => <Hero size="small" title="Spring season" lede="Eight games, one trophy." actions={<Button variant="primary">Join</Button>} /> },
  { id: 'section', name: 'Section', wide: true, render: () => <Section title="Fixtures" lede="Home and away." hue="mint" size="medium" style={{ marginBlockStart: 0 }}><Text>Content goes here.</Text></Section> },
  { id: 'swatch', name: 'Swatch', render: () => <Stack direction="row" gap="xSmall"><Swatch hue="coral" /><Swatch hue="amber" /><Swatch hue="mint" /><Swatch hue="sky" /><Swatch hue="violet" /></Stack> },
  { id: 'eyebrow', name: 'Eyebrow', render: () => <Eyebrow marker>Release notes</Eyebrow> },
  { id: 'feature-card', name: 'FeatureCard', render: () => <FeatureCard title="Offline first">Works on the touchline.</FeatureCard> },
  { id: 'site-footer', name: 'SiteFooter', wide: true, render: () => <SiteFooter brand="Falcons" columns={[{ title: 'Club', links: [{ label: 'Fixtures', href: '#fixtures' }] }, { title: 'Help', links: [{ label: 'Contact', href: '#contact' }] }]}>Est. 2026</SiteFooter> },
];

export const UTILITY: Demo[] = [
  { id: 'theme-toggle', name: 'ThemeToggle', render: () => <Text tone="muted">It’s the sun and moon button in the top bar.</Text> },
  { id: 'focus-trap', name: 'FocusTrap', render: () => <FocusTrap active={false}><Input label="Trapped when active" /></FocusTrap> },
  { id: 'visually-hidden', name: 'VisuallyHidden', render: () => <Text>Heard, not seen:<VisuallyHidden> this part is for screen readers.</VisuallyHidden></Text> },
];
