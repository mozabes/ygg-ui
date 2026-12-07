import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';
import { PrevNext } from './PrevNext';

const meta: Meta<typeof PrevNext> = { title: 'Components/PrevNext', component: PrevNext };
export default meta;
type Story = StoryObj<typeof PrevNext>;

export const Default: Story = {
  render: () => (
    <FakeRouter initial="/learn/shapes">
      <PrevNext previous={{ href: '/learn/layers', title: 'Layers' }} next={{ href: '/learn/masks', title: 'Masks and mattes' }} />
      <CurrentPath />
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('link', { name: /Masks and mattes/ }));
    expect(canvas.getByText('path: /learn/masks')).toBeInTheDocument();
  },
};
export const FirstPage: Story = {
  render: () => <PrevNext next={{ href: '/learn/layers', title: 'Layers', label: 'Start here' }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.queryByText('Previous')).toBeNull();
    expect(canvas.getByRole('link', { name: /Start here/ })).toBeInTheDocument();
  },
};
