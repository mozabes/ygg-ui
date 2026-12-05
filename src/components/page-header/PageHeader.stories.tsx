import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';
import { Breadcrumb, BreadcrumbItem } from '../breadcrumb/Breadcrumb';
import { Button } from '../button/Button';
import { EditIcon, MoreHorizontalIcon, PlusIcon } from '../icon/Icon';
import { Tag } from '../tag/Tag';
import { PageHeader } from './PageHeader';

const meta: Meta<typeof PageHeader> = {
  title: 'Components/PageHeader',
  component: PageHeader,
};
export default meta;
type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {
  args: {
    title: 'Schedule',
    subtitle: '12 events this season',
    actions: (
      <Button variant="primary" prefix={<PlusIcon />}>
        New event
      </Button>
    ),
  },
};

export const WithBackLink: Story = {
  render: () => (
    <FakeRouter initial="/schedule/42">
      <PageHeader
        back={{ href: '/schedule', label: 'Schedule' }}
        title="vs. Lightning"
        subtitle={
          <>
            Sat, Mar 14 · 9:00 AM · Field 3 <Tag variant="success">W 4–2</Tag>
          </>
        }
        actions={
          <>
            <Button variant="default" prefix={<EditIcon />}>
              Edit
            </Button>
            <Button variant="neutral" aria-label="More">
              <MoreHorizontalIcon />
            </Button>
          </>
        }
      />
      <CurrentPath />
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1, name: 'vs. Lightning' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('link', { name: 'Schedule' }));
    await expect(canvas.getByText('path: /schedule')).toBeInTheDocument();
  },
};

export const BackButton: Story = {
  args: {
    back: { label: 'Back', onClick: () => history.back() },
    title: 'A very long page title that has to wrap on a phone-sized screen',
    actions: <Button variant="primary">Save</Button>,
  },
};

export const WithEyebrow: Story = {
  args: {
    eyebrow: (
      <Breadcrumb>
        <BreadcrumbItem href="#">Settings</BreadcrumbItem>
        <BreadcrumbItem>Members</BreadcrumbItem>
      </Breadcrumb>
    ),
    title: 'Members',
    level: 2,
  },
};
