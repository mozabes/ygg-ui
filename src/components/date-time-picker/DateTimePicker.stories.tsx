import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, waitFor } from 'storybook/test';
import { DateTimePicker } from './DateTimePicker';

const meta: Meta<typeof DateTimePicker> = { title: 'Components/DateTimePicker', component: DateTimePicker };
export default meta;
type Story = StoryObj;

const change = fn();

export const Default: Story = { render: () => <DateTimePicker label="Kick-off" clearable helpText="Local time" /> };

export const TestPicksBoth: Story = {
  name: 'Test: Picks a day, then a time',
  render: () => <form data-testid="form"><DateTimePicker label="Kick-off" name="at" defaultValue="2026-03-10T10:30" min="2026-03-05T09:00" onChange={change} locale="en-GB" /></form>,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Kick-off' });
    expect(trigger).toHaveTextContent('10 Mar 2026, 10:30');
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole('gridcell', { name: '12' }));
    expect(change).toHaveBeenLastCalledWith('2026-03-12T10:30');
    fireEvent.change(canvas.getByLabelText('Time'), { target: { value: '15:45' } });
    expect(new FormData(canvas.getByTestId<HTMLFormElement>('form')).get('at')).toBe('2026-03-12T15:45');
    // The first allowed day can't be picked with a time before the minimum.
    fireEvent.change(canvas.getByLabelText('Time'), { target: { value: '08:00' } });
    await userEvent.click(canvas.getAllByRole('gridcell', { name: '5' })[0]);
    expect(change).toHaveBeenLastCalledWith('2026-03-05T09:00');
    await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const TestTooEarly: Story = {
  name: 'Test: Says when it is too early',
  render: () => <DateTimePicker label="Kick-off" defaultValue="2026-03-05T08:00" min="2026-03-05T09:00" locale="en-GB" />,
  play: async ({ canvas }) => expect(canvas.getByText('Choose 5 Mar 2026, 09:00 or later')).toBeVisible(),
};
