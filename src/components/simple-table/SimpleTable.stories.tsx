import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, waitFor } from 'storybook/test';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';
import { Link } from '../link/Link';
import { SimpleTable } from './SimpleTable';

const meta: Meta<typeof SimpleTable> = { title: 'Data/SimpleTable', component: SimpleTable };
export default meta;
type Story = StoryObj<typeof SimpleTable>;

const body = (
  <>
    <thead>
      <tr>
        <th>Scene</th>
        <th data-align="end">Load</th>
        <th data-align="end">Frame</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>loader</td>
        <td data-align="end">2.6 ms</td>
        <td data-align="end">0.16 ms</td>
      </tr>
      <tr>
        <td>orbits</td>
        <td data-align="end">5.1 ms</td>
        <td data-align="end">0.29 ms</td>
      </tr>
    </tbody>
  </>
);

export const Default: Story = {
  render: (args) => <SimpleTable {...args}>{body}</SimpleTable>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('table')).toBeVisible();
    await expect(c.getAllByRole('row')).toHaveLength(3);
    await expect(c.getByText('2.6 ms')).toHaveAttribute('data-align', 'end');
  },
};

export const StripedCompactWithCaption: Story = {
  render: () => (
    <SimpleTable striped density="compact" caption="Median of three runs">
      {body}
    </SimpleTable>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Median of three runs')).toBeVisible();
  },
};

export const Unframed: Story = {
  render: () => <SimpleTable bordered={false}>{body}</SimpleTable>,
};

/** A printed table: plain header over a heavy rule, middle-aligned rows, mono tabular figures. */
export const Printed: Story = {
  render: () => (
    <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono>
      {body}
    </SimpleTable>
  ),
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector('table')!;
    const th = table.querySelector('thead th')!;
    await expect(getComputedStyle(th).backgroundColor).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
    await expect(getComputedStyle(th).borderBottomWidth).toBe('2px');
    await expect(getComputedStyle(table.querySelector('td')!).verticalAlign).toBe('middle');
    await expect(getComputedStyle(table).fontVariantNumeric).toContain('tabular-nums');
  },
};

const TEAMS = [
  ['Senators', 33, 45, '.682'],
  ['Panthers', 31, 39, '.629'],
  ['Lightning', 29, 37, '.638'],
  ['Bruins', 29, 35, '.603'],
  ['Canadiens', 32, 35, '.547'],
  ['Sabres', 30, 31, '.517'],
] as const;

/**
 * Standings: your team highlighted, a strong rule under the top three and a dashed one under the
 * wild-card line, a faded team, every row a link, and the name column pinned while the numbers scroll.
 */
export const RowMarkers: Story = {
  render: () => (
    <FakeRouter initial="/">
      <div style={{ maxWidth: 360 }}>
        <SimpleTable bordered={false} header="rule" mono stickyColumn>
          <thead>
            <tr>
              <th>Team</th>
              <th data-align="end">GP</th>
              <th data-align="end">PTS</th>
              <th data-align="end">P%</th>
              <th data-align="end">Streak</th>
              <th data-align="end">Last 10</th>
            </tr>
          </thead>
          <tbody>
            {TEAMS.map(([team, gp, pts, pct], i) => (
              <tr key={team} data-highlight={team === 'Bruins' ? '' : undefined} data-break={i === 2 ? 'strong' : i === 4 ? 'dashed' : undefined} data-muted={i === 5 ? '' : undefined}>
                <td>
                  <Link href={`/teams/${team.toLowerCase()}`} data-row-link>
                    {team}
                  </Link>
                </td>
                <td data-align="end">{gp}</td>
                <td data-align="end">{pts}</td>
                <td data-align="end">{pct}</td>
                <td data-align="end">W2</td>
                <td data-align="end">6-3-1</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Division</td>
              <td data-align="end">184</td>
              <td data-align="end">222</td>
              <td data-align="end">.603</td>
              <td data-align="end" />
              <td data-align="end" />
            </tr>
          </tfoot>
        </SimpleTable>
      </div>
      <CurrentPath />
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const rows = canvasElement.querySelectorAll('tbody tr');
    const cell = (i: number) => getComputedStyle(rows[i]!.querySelector('td')!);
    // Highlighted row tints; plain rows don't.
    await expect(cell(3).backgroundColor).not.toBe(cell(0).backgroundColor);
    // Group breaks: strong under the top three, dashed under the wild-card line.
    await expect(cell(2).borderBottomWidth).toBe('2px');
    await expect(cell(4).borderBottomStyle).toBe('dashed');
    // Faded row.
    await expect(cell(5).color).not.toBe(cell(0).color);
    // Totals: bold over a heavy rule.
    const total = getComputedStyle(canvasElement.querySelector('tfoot td')!);
    await expect(Number(total.fontWeight)).toBeGreaterThanOrEqual(600);
    await expect(total.borderTopWidth).toBe('2px');
    // The first column stays put.
    await expect(cell(0).position).toBe('sticky');
    // The whole row is the link: clicking a number cell follows it.
    await userEvent.click(rows[1]!.querySelectorAll('td')[2]!);
    await expect(c.getByText('path: /teams/panthers')).toBeVisible();
  },
};

export const TestTabStop: Story = {
  name: 'Test: Only a table that scrolls takes a tab stop',
  render: () => (
    <div style={{ width: '10rem' }}>
      <SimpleTable mono>
        <tbody><tr><td>Falcons</td><td>Otters</td><td>Panthers</td></tr></tbody>
      </SimpleTable>
      <SimpleTable>
        <tbody><tr><td>1</td></tr></tbody>
      </SimpleTable>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [wide, narrow] = [...canvasElement.querySelectorAll('table')].map((t) => t.parentElement!);
    await waitFor(() => expect(wide!.tabIndex).toBe(0));
    expect(narrow!.tabIndex).toBe(-1);
  },
};
