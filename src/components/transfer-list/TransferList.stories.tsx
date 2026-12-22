import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { TransferList } from './TransferList';

const meta: Meta<typeof TransferList> = { title: 'Components/TransferList', component: TransferList };
export default meta;
type Story = StoryObj;

const players = ['Ana Kim', 'Mo Sato', 'Lee Park', 'Ida Berg', 'Sam Cole', 'Noor Aziz'].map((label) => ({ value: label.split(' ')[0].toLowerCase(), label }));
const change = fn();

export const Default: Story = { render: () => <TransferList label="Squad" options={players} defaultValue={['mo']} fromLabel="Players" toLabel="Starting" searchable /> };

export const TestMoves: Story = {
  name: 'Test: Moves and searches',
  render: () => <TransferList label="Squad" options={players} defaultValue={['mo']} fromLabel="Players" toLabel="Starting" searchable onChange={change} />,
  play: async ({ canvas }) => {
    const from = within(canvas.getByRole('region', { name: 'Players' }));
    const to = within(canvas.getByRole('region', { name: 'Starting' }));
    const add = canvas.getByRole('button', { name: 'Add' });
    expect(add).toBeDisabled();
    await userEvent.click(from.getByRole('checkbox', { name: 'Lee Park' }));
    await userEvent.click(from.getByRole('checkbox', { name: 'Ana Kim' }));
    await userEvent.click(add);
    expect(change).toHaveBeenLastCalledWith(['mo', 'ana', 'lee']);
    expect(to.getByRole('checkbox', { name: 'Lee Park' })).not.toBeChecked();
    expect(canvas.getByRole('status')).toHaveTextContent('2 moved to Starting');
    // All, of what the search leaves.
    await userEvent.type(from.getByRole('searchbox'), 'sam');
    await userEvent.click(from.getByRole('checkbox', { name: 'All in Players' }));
    await userEvent.click(add);
    expect(change).toHaveBeenLastCalledWith(['mo', 'ana', 'lee', 'sam']);
  },
};
