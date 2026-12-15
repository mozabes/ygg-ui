import type { Meta, StoryObj } from '@storybook/react-vite';
import { Navbar } from './Navbar';
import { Link } from '../link/Link';
import { Button } from '../button/Button';
import { expect, userEvent, within } from 'storybook/test';

const meta: Meta<typeof Navbar> = {
  title: 'Components/Navbar',
  component: Navbar,
  argTypes: { sticky: { control: 'boolean' } },
};
export default meta;
type Story = StoryObj<typeof Navbar>;

export const Default: Story = {
  render: (args) => (
    <Navbar
      {...args}
      brand="Yggdrasil"
      actions={
        <Button size="small" variant="primary">
          Sign in
        </Button>
      }
    >
      <Link href="#">Overview</Link>
      <Link href="#">Components</Link>
      <Link href="#">Tokens</Link>
    </Navbar>
  ),
};

/** `contained` lines the content up with a Container; `plainLinks` drops underlines and the external-link icon. */
export const ContainedPlain: Story = {
  render: () => (
    <div style={{ width: 1100 }}>
      <Navbar contained="medium" plainLinks brand="ygg-animation" data-testid="bar" actions={<Button size="small">GitHub</Button>}>
        <Link href="/learn">Learn</Link>
        <Link href="https://example.com" external>Storybook</Link>
      </Navbar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByTestId('bar');
    const brand = bar.querySelector('div > div') as HTMLElement;
    // The content sits inside a Container (56rem max), not the full 1100px bar.
    expect(brand.parentElement!.getBoundingClientRect().width).toBeLessThanOrEqual(56 * 16 + 1);
    const external = within(bar).getByRole('link', { name: 'Storybook' });
    expect(getComputedStyle(external).textDecorationLine).toBe('none');
    expect(getComputedStyle(external.querySelector('svg')!).display).toBe('none');
  },
};

/** `stacked`: brand and actions on top, a rule, then the links on their own row (a masthead). */
export const Stacked: Story = {
  render: () => (
    <Navbar
      stacked
      plainLinks
      brand="The Daily Ygg"
      actions={<Button size="small">Subscribe</Button>}
    >
      <Link href="#" aria-current="page">Front page</Link>
      <Link href="#">Sports</Link>
      <Link href="#">Weather</Link>
    </Navbar>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation');
    const brand = canvas.getByText('The Daily Ygg');
    // The links sit on a row below the brand, not beside it.
    expect(nav.getBoundingClientRect().top).toBeGreaterThan(brand.getBoundingClientRect().bottom);
    expect(canvas.getByRole('link', { name: 'Front page' })).toHaveAttribute('aria-current', 'page');
  },
};

/**
 * `collapseLinks`: on a phone the links sit behind a menu button at the end of the bar. Following a
 * link, Escape or a click outside closes the list. Pick a phone viewport to see it.
 */
export const CollapsedLinks: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ minHeight: 320 }}>
      <Navbar collapseLinks plainLinks linksAlign="end" brand="ygg-ui" actions={<Button size="small">Theme</Button>}>
        <Link href="#components">Components</Link>
        <Link href="#theming">Theming</Link>
        <Link href="#agents">For agents</Link>
      </Navbar>
      <p style={{ padding: 16 }}>Page content</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Tests run at a desktop width; switch Storybook to a phone viewport to run the menu checks.
    if (!matchMedia('(max-width: 40rem)').matches) {
      expect(canvas.queryByRole('button', { name: 'Menu' })).toBeNull();
      expect(canvas.getByRole('link', { name: 'Theming' })).toBeVisible();
      return;
    }
    const button = canvas.getByRole('button', { name: 'Menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(canvas.queryByRole('link', { name: 'Theming' })).toBeNull();

    // The menu button is the last thing in the bar, after the actions.
    const theme = canvas.getByRole('button', { name: 'Theme' });
    expect(button.getBoundingClientRect().left).toBeGreaterThan(theme.getBoundingClientRect().right);

    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const theming = canvas.getByRole('link', { name: 'Theming' });
    // The list opens under the bar, one link per row.
    expect(theming.getBoundingClientRect().top).toBeGreaterThan(button.getBoundingClientRect().bottom);
    const components = canvas.getByRole('link', { name: 'Components' });
    expect(theming.getBoundingClientRect().top).toBeGreaterThan(components.getBoundingClientRect().bottom - 1);

    await userEvent.click(theming);
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(button);
    await userEvent.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();

    await userEvent.click(button);
    await userEvent.click(canvas.getByText('Page content'));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  },
};
