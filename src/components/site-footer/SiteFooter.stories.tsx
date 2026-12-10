import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';
import { SiteFooter } from './SiteFooter';

const meta: Meta<typeof SiteFooter> = { title: 'Components/SiteFooter', component: SiteFooter };
export default meta;
type Story = StoryObj<typeof SiteFooter>;

export const Default: Story = {
  render: () => (
    <FakeRouter>
      <SiteFooter
        brand="ygg-animation"
        columns={[
          { title: 'Learn', links: [{ label: 'How animation works', href: '/learn' }, { label: 'For agents', href: '/agents' }] },
          { title: 'Project', links: [{ label: 'Roadmap', href: '/roadmap' }, { label: 'GitHub', href: 'https://example.com', external: true }] },
        ]}
      >
        MIT licence · v0.4
      </SiteFooter>
      <CurrentPath />
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('link', { name: 'Roadmap' }));
    expect(canvas.getByText('path: /roadmap')).toBeInTheDocument();
    const gh = canvas.getByRole('link', { name: /GitHub/ });
    expect(gh).toHaveAttribute('target', '_blank');
    expect(canvas.getByText(/MIT licence/)).toBeInTheDocument();
  },
};

/** No columns, no brand: one line under the rule, fine print at each end. */
export const Simple: Story = {
  render: () => (
    <FakeRouter>
      <SiteFooter end="Data from ESPN · Highlights from the NBA on YouTube">
        Made by <a href="https://example.com">Mike O’Brien</a>.
      </SiteFooter>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByText(/Made by/)).toBeInTheDocument();
    expect(canvas.getByText(/Data from ESPN/)).toBeInTheDocument();
    expect(canvasElement.querySelector('nav')).toBeNull();
    expect(canvasElement.querySelector('h2')).toBeNull();
  },
};
