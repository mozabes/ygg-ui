import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { MentionInput } from './MentionInput';

const meta: Meta<typeof MentionInput> = { title: 'Components/MentionInput', component: MentionInput };
export default meta;
type Story = StoryObj;

const people = ['Ana Kim', 'Andy Moss', 'Mo Sato'].map((label) => ({ value: label.toLowerCase(), label }));
const mentioned = fn();

export const Default: Story = { render: () => <MentionInput label="Comment" options={people} placeholder="Type @ to mention someone" /> };

export const TestMention: Story = {
  name: 'Test: Mention',
  render: () => <MentionInput label="Comment" options={people} onMention={mentioned} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole<HTMLTextAreaElement>('textbox', { name: 'Comment' });
    await userEvent.type(input, 'Write to me@an');
    expect(canvas.queryByRole('option')).toBeNull();
    await userEvent.type(input, ' or @an');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(2));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(input.value).toBe('Write to me@an or @Andy Moss ');
    expect(mentioned.mock.calls.at(-1)![0].label).toBe('Andy Moss');
    await waitFor(() => expect(input.selectionStart).toBe(input.value.length));
    expect(canvas.queryByRole('option')).toBeNull();
    // Escape closes it and it stays closed for that word.
    await userEvent.keyboard('@sa');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(1));
    await userEvent.keyboard('{Escape}t');
    expect(canvas.queryByRole('option')).toBeNull();
  },
};
