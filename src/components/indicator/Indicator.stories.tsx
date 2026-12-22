import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Avatar } from '../avatar/Avatar';
import { Button } from '../button/Button';
import { BellIcon } from '../icon/Icon';
import { Indicator } from './Indicator';

const meta: Meta<typeof Indicator> = { title: 'Components/Indicator', component: Indicator };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '2rem' }}>
      <Indicator count={3} label="unread"><Button aria-label="Notifications"><BellIcon /></Button></Indicator>
      <Indicator count={120} label="unread"><Button aria-label="Inbox"><BellIcon /></Button></Indicator>
      <Indicator label="online" variant="success" placement="bottom-end"><Avatar initials="AK" label="Ana Kim" /></Indicator>
      <Indicator count={0} label="new"><Button aria-label="Quiet"><BellIcon /></Button></Indicator>
    </div>
  ),
  play: async ({ canvas }) => {
    expect(canvas.getByText('99+')).toBeVisible();
    expect(canvas.getByText('120 unread')).toBeInTheDocument();
    expect(canvas.queryByText('0 new')).toBeNull();
  },
};
