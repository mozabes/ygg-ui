import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Avatar } from '../avatar/Avatar';
import { Button } from '../button/Button';
import { Message, MessageList } from './Message';

const meta: Meta<typeof Message> = { title: 'Components/Message', component: Message };
export default meta;
type Story = StoryObj;

const Long = () => {
  const [n, setN] = useState(12);
  return (
    <>
      <MessageList height="12rem" aria-label="Team chat">
        {Array.from({ length: n }, (_, i) => <Message key={i} from={i % 3 ? 'them' : 'me'}>Message {i + 1}</Message>)}
      </MessageList>
      <Button onClick={() => setN(n + 1)}>Add</Button>
    </>
  );
};

export const Default: Story = {
  render: () => (
    <MessageList aria-label="Team chat" height="26rem">
      <Message author="Ana Kim" meta="10:02" avatar={<Avatar initials="AK" label="Ana Kim" />}>Is the pitch open on Saturday?</Message>
      <Message avatar={null} continued>I can bring the goals.</Message>
      <Message from="me" author="You" meta="10:05">Yes, from nine.</Message>
      <Message from="me" continued actions={<Button size="small" variant="text">Try again</Button>}>See you there.</Message>
    </MessageList>
  ),
};

export const TestStaysAtTheBottom: Story = {
  name: 'Test: Stays at the bottom',
  render: () => <Long />,
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    const left = () => log.scrollHeight - log.scrollTop - log.clientHeight;
    await waitFor(() => expect(left()).toBeLessThan(2));
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(left()).toBeLessThan(2));
    // The list's own scroll is reported late: here, once the next message has already made it taller.
    const before = log.scrollHeight;
    canvas.getByRole('button', { name: 'Add' }).click();
    await Promise.resolve();
    expect(log.scrollHeight).toBeGreaterThan(before);
    log.dispatchEvent(new Event('scroll'));
    await waitFor(() => expect(left()).toBeLessThan(2));
    // Reading further up, a new one doesn't pull you down.
    log.scrollTop = 0;
    log.dispatchEvent(new Event('scroll'));
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));
    await new Promise((r) => setTimeout(r, 80));
    expect(log.scrollTop).toBe(0);
  },
};
