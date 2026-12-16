import type { ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';
import { Avatar } from '../avatar/Avatar';
import { ChevronRightIcon } from '../icon/Icon';
import { Tag } from '../tag/Tag';
import { Heading, Text } from '../typography/Typography';
import { Row, RowList } from './Row';

const meta: Meta<typeof Row> = {
  title: 'Components/Row',
  component: Row,
};
export default meta;
type Story = StoryObj<typeof Row>;

const Frame = ({ width = 390, children }: { width?: number; children: ReactNode }) => (
  <div data-testid="frame" style={{ width, maxWidth: '100%', border: '1px dashed var(--ygg-surface-border-soft-color)' }}>
    {children}
  </div>
);

export const Default: Story = {
  render: () => (
    <Frame>
      <Row start={<Avatar initials="BS" label="Blue Sharks" />} end={<Tag variant="success">W 5–1</Tag>}>
        <Text weight="bold" lines={1}>
          vs Blue Sharks
        </Text>
        <Text tone="muted" size="small" lines={1}>
          Sat, Nov 14 · Riverside Park
        </Text>
      </Row>
    </Frame>
  ),
};

/** The body shrinks and truncates; the row never grows past its container, even at 280px. */
export const LongTextTruncates: Story = {
  render: () => (
    <Frame width={280}>
      <Row start={<Avatar initials="LF" label="x" />} end={<Tag variant="warning">Live 2–2</Tag>}>
        <Text weight="bold" lines={1}>
          Lakeside Falcons Under-7 Championship Qualifier Round Two
        </Text>
        <Text tone="muted" size="small" lines={1}>
          Saturday, November 14 at 9:00 AM · Riverside Memorial Park, Field 3 (north end)
        </Text>
      </Row>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const frame = within(canvasElement).getByTestId('frame');
    const title = within(frame).getByText(/Lakeside Falcons/);
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
    await expect(frame.scrollWidth).toBeLessThanOrEqual(frame.clientWidth);
  },
};

/** `href` makes the whole row a link through the LinkProvider. */
export const AsLink: Story = {
  render: () => (
    <FakeRouter initial="/schedule">
      <Frame>
        <Row href="/games/42" start="🏆" end={<ChevronRightIcon />}>
          <Text weight="bold">vs Blue Sharks</Text>
          <Text tone="muted" size="small">
            Final · 5–1
          </Text>
        </Row>
        <CurrentPath />
      </Frame>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('link', { name: /vs Blue Sharks/ }));
    await expect(canvas.getByText('path: /games/42')).toBeInTheDocument();
  },
};

/** `onClick` makes it a button: Tab reaches it, Enter and Space activate it. */
export const AsButton: Story = {
  args: { onClick: fn(), children: <Text weight="bold">Tap me</Text> },
  play: async ({ canvasElement, args }) => {
    const row = within(canvasElement).getByRole('button', { name: 'Tap me' });
    await userEvent.tab();
    await expect(row).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

const games = [
  { id: 1, day: 'Nov 14', title: 'vs Blue Sharks', place: 'Riverside Park', result: 'W 5–1' },
  { id: 2, day: 'Nov 7', title: 'at Lakeside Falcons', place: 'Lakeside Fields', result: 'D 2–2' },
  { id: 3, day: 'Oct 31', title: 'vs Red Rockets', place: 'Riverside Park', result: 'L 1–3' },
];

/** `startWidth` keeps the body column aligned down a list of rows with different start content. */
export const ListWithStartWidth: Story = {
  render: () => (
    <Frame>
      <RowList aria-label="Games">
        {games.map((g) => (
          <Row key={g.id} startWidth="3.5rem" start={<Heading level={4} size="medium">{g.day}</Heading>} end={<Tag variant={g.result[0] === 'W' ? 'success' : 'neutral'}>{g.result}</Tag>}>
            <Text weight="bold" lines={1}>
              {g.title}
            </Text>
            <Text tone="muted" size="small" lines={1}>
              {g.place}
            </Text>
          </Row>
        ))}
      </RowList>
    </Frame>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', { name: 'Games' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    const lefts = within(list).getAllByText(/^vs |^at /).map((el) => Math.round(el.getBoundingClientRect().left));
    await expect(new Set(lefts).size).toBe(1);
  },
};

export const PressableList: Story = {
  render: () => (
    <FakeRouter initial="/">
      <Frame>
        <RowList aria-label="Games">
          {games.map((g) => (
            <Row key={g.id} href={`/games/${g.id}`} end={<ChevronRightIcon />}>
              <Text weight="bold" lines={1}>
                {g.title}
              </Text>
              <Text tone="muted" size="small">
                {g.day} · {g.place}
              </Text>
            </Row>
          ))}
        </RowList>
        <CurrentPath />
      </Frame>
    </FakeRouter>
  ),
};

const GAMES = [
  ['7:00 PM', 'Bruins at Rangers', 'ESPN+ · NESN / MSG', 'Final 3–2'],
  ['7:30 PM', 'Lightning at Panthers', 'TNT', 'Q2 · 1–1'],
  ['10:00 PM', 'Kings at Kraken', 'Not posted yet', ''],
] as const;

/** A schedule: time | matchup | where to watch | result. On a phone the detail drops under the matchup. */
export const WithDetail: Story = {
  render: () => (
    <FakeRouter initial="/">
      <Frame width={720}>
        <RowList>
          {GAMES.map(([time, match, watch, result]) => (
            <Row key={match} href={`/games/${match}`} start={<Text as="span" size="small" mono>{time}</Text>} startWidth="5.5rem" detail={<Text as="span" size="small" tone="muted">{watch}</Text>} end={result && <Text as="span" size="small">{result}</Text>}>
              <Text as="span" weight="semibold">{match}</Text>
            </Row>
          ))}
        </RowList>
        <CurrentPath />
      </Frame>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const row = c.getByRole('link', { name: /Bruins at Rangers/ });
    const body = within(row).getByText('Bruins at Rangers');
    const detail = within(row).getByText(/ESPN\+/);
    // Wide: the detail sits beside the matchup, after it.
    await expect(detail.getBoundingClientRect().left).toBeGreaterThan(body.getBoundingClientRect().right);
    // The phone layout is computed from the slots present.
    await expect(row.style.getPropertyValue('--ygg-row-areas-narrow')).toBe('"start body end" "start detail end"');
    await userEvent.click(detail);
    await expect(c.getByText('path: /games/Bruins at Rangers')).toBeVisible();
  },
};

/** Each row on its own card, in whatever look the theme gives cards. */
export const Cards: Story = {
  render: () => (
    <RowList cards>
      <Row href="/players/7" end="7">Ana Kim</Row>
      <Row href="/players/5" end="5">Mo Sato</Row>
    </RowList>
  ),
};
