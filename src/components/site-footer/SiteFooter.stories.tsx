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
