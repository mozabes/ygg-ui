import type { Meta, StoryObj } from '@storybook/react-vite';
import { Navbar } from './Navbar';
import { Link } from '../link/Link';
import { Button } from '../button/Button';
import { expect, within } from 'storybook/test';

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
