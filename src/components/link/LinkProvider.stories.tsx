import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';
import { Breadcrumb, BreadcrumbItem } from '../breadcrumb/Breadcrumb';
import { Stack } from '../stack/Stack';
import { Text } from '../typography/Typography';
import { Link } from './Link';
import { LinkProvider, matchHref } from './LinkProvider';

const meta: Meta<typeof LinkProvider> = {
  title: 'Components/LinkProvider',
  component: LinkProvider,
  parameters: {
    docs: {
      description: {
        component:
          'Plugs a router into every ygg-ui link (Link, Tabs, TabBar, NavRail, Dock, Sidebar, Breadcrumb, PageHeader). `component` renders internal links; `isActive` marks nav items current. For react-router: `const RouterLink = ({ href, ...rest }) => <Link to={href} {...rest} />;` and `isActive={(href, end) => matchHref(useLocation().pathname, href, end)}`. These stories use an in-memory router.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof LinkProvider>;

export const RoutedLinks: Story = {
  render: () => (
    <FakeRouter initial="/teams">
      <Stack gap="medium">
        <CurrentPath />
        <Breadcrumb>
          <BreadcrumbItem href="/">Home</BreadcrumbItem>
          <BreadcrumbItem href="/teams">Teams</BreadcrumbItem>
          <BreadcrumbItem>Roster</BreadcrumbItem>
        </Breadcrumb>
        <Text>
          Internal links route: <Link href="/teams/roster">Roster</Link>. External links stay plain anchors:{' '}
          <Link href="https://example.com" external>
            example.com
          </Link>
          .
        </Text>
      </Stack>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('link', { name: 'Roster' }));
    await expect(canvas.getByText('path: /teams/roster')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('link', { name: 'Home' }));
    await expect(canvas.getByText('path: /')).toBeInTheDocument();
  },
};

export const MatchHref: Story = {
  render: () => {
    const cases: [string, string, boolean][] = [
      ['/team', '/team', false],
      ['/team/roster', '/team', false],
      ['/teams', '/team', false],
      ['/team/roster', '/team', true],
      ['/', '/', true],
      ['/team', '/', false],
      ['/team/', '/team?tab=1', true],
    ];
    return (
      <table style={{ borderCollapse: 'collapse', fontSize: 'var(--ygg-font-size-small)' }}>
        <thead>
          <tr>
            <th align="left">pathname</th>
            <th align="left">href</th>
            <th align="left">end</th>
            <th align="left">match</th>
          </tr>
        </thead>
        <tbody>
          {cases.map(([p, h, end]) => (
            <tr key={`${p}${h}${end}`}>
              <td>{p}</td>
              <td>{h}</td>
              <td>{String(end)}</td>
              <td data-testid="match">{String(matchHref(p, h, end))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  },
  play: async ({ canvasElement }) => {
    const got = within(canvasElement)
      .getAllByTestId('match')
      .map((td) => td.textContent);
    await expect(got).toEqual(['true', 'true', 'false', 'false', 'true', 'false', 'true']);
  },
};
