import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, AvatarGroup } from './Avatar';

const meta: Meta<typeof Avatar> = {
  title: 'Components/Avatar',
  component: Avatar,
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    shape: {
      control: 'select',
      options: ['circle', 'square'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const Default: Story = {
  args: {
    initials: 'MO',
    label: 'Mike O',
  },
};

export const WithImage: Story = {
  args: {
    image: 'https://i.pravatar.cc/128?u=ygg',
    label: 'User avatar',
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <Avatar size="small" initials="SM" label="Small" />
      <Avatar size="medium" initials="MD" label="Medium" />
      <Avatar size="large" initials="LG" label="Large" />
    </div>
  ),
};

export const Shapes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <Avatar shape="circle" initials="CI" label="Circle" />
      <Avatar shape="square" initials="SQ" label="Square" />
    </div>
  ),
};

export const WithStatus: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <Avatar initials="ON" label="Online" status="hsl(142 71% 45%)" />
      <Avatar initials="AW" label="Away" status="hsl(38 92% 50%)" />
      <Avatar initials="OF" label="Offline" status="hsl(240 4% 46%)" />
    </div>
  ),
};

export const Group: StoryObj<typeof AvatarGroup> = {
  render: () => (
    <AvatarGroup max={4}>
      {['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Edsger Dijkstra', 'Barbara Liskov', 'Ken Thompson'].map((n) => (
        <Avatar key={n} label={n} />
      ))}
    </AvatarGroup>
  ),
};
