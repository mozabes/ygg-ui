import type { Meta, StoryObj } from '@storybook/react-vite';
import { Popover } from './Popover';
import { Button } from '../button/Button';

const meta: Meta<typeof Popover> = {
  title: 'Components/Popover',
  component: Popover,
  argTypes: {
    placement: {
      control: 'select',
      options: ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end'],
    },
    disabled: { control: 'boolean' },
    distance: { control: 'number' },
  },
};

export default meta;
type Story = StoryObj<typeof Popover>;

export const Default: Story = {
  args: {
    trigger: <Button>Click me</Button>,
    children: <div>Popover content goes here.</div>,
  },
};

export const TestPlacements: Story = {
  name: 'Test: Placements',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', padding: '6rem 2rem' }}>
      <Popover trigger={<Button>Top Start</Button>} placement="top-start">
        <div>Top start popover</div>
      </Popover>
      <Popover trigger={<Button>Top</Button>} placement="top">
        <div>Top popover</div>
      </Popover>
      <Popover trigger={<Button>Bottom</Button>} placement="bottom">
        <div>Bottom popover</div>
      </Popover>
      <Popover trigger={<Button>Bottom End</Button>} placement="bottom-end">
        <div>Bottom end popover</div>
      </Popover>
    </div>
  ),
};

export const Placements: Story = { ...TestPlacements, name: undefined, play: undefined };

export const RichContent: Story = {
  args: {
    trigger: <Button>User info</Button>,
    children: (
      <div style={{ minWidth: 200 }}>
        <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>John Doe</div>
        <div style={{ opacity: 0.7, marginBottom: '0.25rem' }}>john@example.com</div>
        <div style={{ opacity: 0.7 }}>Admin</div>
      </div>
    ),
  },
};

export const Disabled: Story = {
  args: {
    trigger: <Button>Disabled</Button>,
    disabled: true,
    children: <div>You should not see this.</div>,
  },
};
