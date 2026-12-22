import {
  ActionsCell, Avatar, AvatarGroup, Badge, BellIcon, Button, Carousel, CompareSlider, DescriptionList, EditableText, EditIcon, Grid, Heading, Image, InfiniteScroll, MediaHeader, MediaTile,
  Indicator, Lightbox, MediaPlayer, Message, MessageList, ShowMore, Progress, ScrollArea, SimpleTable, Stack, Stat, StatGroup, StatusCell, Table, Tag, Text,
  Timeline, TreeView, UserCell, VirtualList, VisuallyHidden,
} from '@mozabes/ygg-ui';
import { useState } from 'react';
import { art, type Demo } from './shared';

const SHOTS = [art('#ff5d73', '#ffc53d'), art('#4cc9f0', '#b18cff'), art('#7be0a0', '#4cc9f0')];

function Gallery() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <Button onClick={() => setIndex(0)}>Open lightbox</Button>
      <Lightbox items={SHOTS.map((src, i) => ({ src, alt: `Photo ${i + 1}` }))} index={index} onIndexChange={setIndex} />
    </>
  );
}

/** One second of silence, so the player has something real to load. */
function makeSilence() {
  const rate = 8000;
  const bytes = new Uint8Array(44 + rate).fill(128);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, 36 + rate, true); text(8, 'WAVE'); text(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate, true); view.setUint16(32, 1, true); view.setUint16(34, 8, true);
  text(36, 'data'); view.setUint32(40, rate, true);
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
}
let silence: string | undefined;
const silenceUrl = () => (silence ??= makeSilence());

const Player = () => <MediaPlayer type="audio" src={silenceUrl()} title="Half-time whistle" />;

function More() {
  const [count, setCount] = useState(8);
  return (
    <ScrollArea height="9rem">
      <InfiniteScroll hasMore={count < 40} onLoadMore={() => setCount((c) => c + 8)}>
        {Array.from({ length: count }, (_, i) => <Text key={i}>Match {i + 1}</Text>)}
      </InfiniteScroll>
    </ScrollArea>
  );
}

const PEOPLE = [
  { id: 1, name: 'Ana Kim', goals: 7, status: 'Fit' },
  { id: 2, name: 'Jo Reyes', goals: 3, status: 'Out' },
  { id: 3, name: 'Mo Sato', goals: 5, status: 'Fit' },
];

export const DATA: Demo[] = [
  { id: 'message', name: 'Message', render: () => <MessageList aria-label="Team chat" height="18rem"><Message author="Ana Kim" meta="10:02" avatar={<Avatar initials="AK" label="Ana Kim" />}>Is the pitch open on Saturday?</Message><Message from="me" author="You" meta="10:05">Yes, from nine.</Message></MessageList> },
  { id: 'indicator', name: 'Indicator', render: () => <Stack direction="row" gap="xLarge"><Indicator count={3} label="unread"><Button aria-label="Notifications"><BellIcon /></Button></Indicator><Indicator label="online" variant="success" placement="bottom-end"><Avatar initials="JR" label="Jo Reyes" /></Indicator></Stack> },
  { id: 'editable-text', name: 'EditableText', render: () => <Heading level={4}><EditableText label="Team name" defaultValue="Falcons" required /></Heading> },
  { id: 'show-more', name: 'ShowMore', render: () => <ShowMore height="5rem"><Text>The first half was all Otters. Falcons barely left their own third, and Ana kept them in it with two good saves. After the break they moved Mo wide, found room down the left, and scored twice in five minutes. Jo added a third at the end.</Text></ShowMore> },
  { id: 'compare-slider', name: 'CompareSlider', render: () => <CompareSlider label="Two kits" beforeLabel="Home" afterLabel="Away" before={<img src={SHOTS[0]} alt="Home kit colours" />} after={<img src={SHOTS[1]} alt="Away kit colours" />} /> },
  {
    id: 'table', name: 'Table', wide: true, render: () => (
      <Table
        rows={PEOPLE}
        rowKey="id"
        selectable
        columns={[
          { key: 'name', label: 'Player', sortable: true, render: (r) => <UserCell name={r.name} /> },
          { key: 'goals', label: 'Goals', sortable: true, align: 'end' },
          { key: 'status', label: 'Status', render: (r) => <StatusCell label={r.status} variant={r.status === 'Fit' ? 'success' : 'danger'} dot /> },
          { key: 'edit', label: <VisuallyHidden>Edit</VisuallyHidden>, align: 'end', render: (r) => <ActionsCell actions={[{ label: `Edit ${r.name}`, icon: <EditIcon />, onClick: () => {} }]} /> },
        ]}
      />
    ),
  },
  { id: 'simple-table', name: 'SimpleTable', render: () => <SimpleTable><thead><tr><th>Team</th><th data-align="end">Points</th></tr></thead><tbody><tr><td>Falcons</td><td data-align="end">26</td></tr><tr><td>Otters</td><td data-align="end">21</td></tr></tbody></SimpleTable> },
  { id: 'description-list', name: 'DescriptionList', render: () => <DescriptionList items={[{ term: 'Kickoff', description: '10:00' }, { term: 'Field', description: 'North 2' }]} /> },
  { id: 'stat', name: 'Stat', render: () => <Stat label="Goals this season" value={34} delta="+12%" trend="up" /> },
  { id: 'stat-group', name: 'StatGroup', render: () => <StatGroup divided><Stat label="Won" value={8} /><Stat label="Drawn" value={2} /><Stat label="Lost" value={1} /></StatGroup> },
  { id: 'progress', name: 'Progress', render: () => <Stack gap="medium"><Progress value={72} label="Season" /><Progress value={45} variant="success" shape="circle" label="Fitness" /></Stack> },
  { id: 'timeline', name: 'Timeline', render: () => <Timeline items={[{ title: 'Kickoff', time: '10:00', variant: 'success' }, { title: 'Half time', time: '10:30', variant: 'warning' }, { title: 'Full time', time: '11:05' }]} /> },
  { id: 'tree-view', name: 'TreeView', render: () => <TreeView label="Files" defaultExpanded={['src']} nodes={[{ id: 'src', label: 'src', children: [{ id: 'app', label: 'App.tsx' }, { id: 'main', label: 'main.tsx' }] }, { id: 'pkg', label: 'package.json' }]} /> },
  { id: 'badge', name: 'Badge', render: () => <Stack direction="row" gap="small"><Badge variant="primary">3</Badge><Badge variant="success">12</Badge><Badge variant="warning">7</Badge><Badge variant="danger" pill>99+</Badge></Stack> },
  { id: 'tag', name: 'Tag', render: () => <Stack direction="row" gap="xSmall" wrap><Tag variant="success">Won</Tag><Tag variant="warning">Draw</Tag><Tag variant="danger">Lost</Tag><Tag removable removeLabel="Remove friendly">Friendly</Tag></Stack> },
  { id: 'avatar', name: 'Avatar', render: () => <Stack direction="row" gap="medium" align="center"><Avatar initials="AK" label="Ana Kim" size="large" /><AvatarGroup max={3}><Avatar label="Jo Reyes" /><Avatar label="Mo Sato" /><Avatar label="Li Wu" /><Avatar label="Sam Poe" /></AvatarGroup></Stack> },
  { id: 'virtual-list', name: 'VirtualList', render: () => <VirtualList items={Array.from({ length: 10000 }, (_, i) => i)} itemHeight={28} height={150} renderItem={(i) => <Text>Row {i + 1} of 10,000</Text>} /> },
  { id: 'infinite-scroll', name: 'InfiniteScroll', render: () => <More /> },
  { id: 'media-tile', name: 'MediaTile', render: () => <Grid minColumnWidth="7rem">{SHOTS.slice(0, 2).map((s, i) => <MediaTile key={i} href="#media-tile" src={s} title={['Tides', 'Northern Lights'][i]} subtitle="Ana Kim" />)}<MediaTile src={null} title="No cover" /></Grid> },
  { id: 'media-header', name: 'MediaHeader', render: () => <MediaHeader image={<Image src={SHOTS[0]} alt="" ratio={1} width="100%" rounded />} imageWidth="8rem"><Heading level={3}>Tides</Heading><Text tone="muted">Ana Kim, 2019</Text></MediaHeader> },
  { id: 'image', name: 'Image', render: () => <Image src={SHOTS[0]} alt="Coral and amber placeholder" ratio={16 / 9} rounded /> },
  { id: 'carousel', name: 'Carousel', render: () => <Carousel label="Photos">{SHOTS.map((s, i) => <Image key={i} src={s} alt={`Photo ${i + 1}`} ratio={16 / 9} rounded />)}</Carousel> },
  { id: 'lightbox', name: 'Lightbox', render: () => <Gallery /> },
  { id: 'media-player', name: 'MediaPlayer', render: () => <Player /> },
];
