import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { MonthPicker } from './MonthPicker';

const meta: Meta<typeof MonthPicker> = { title: 'Components/MonthPicker', component: MonthPicker };
export default meta;
type Story = StoryObj;

const change = fn();

export const Default: Story = { render: () => <MonthPicker label="Report month" clearable /> };

export const TestKeyboard: Story = {
  name: 'Test: Keyboard and limits',
  render: () => <MonthPicker label="Month" defaultValue="2026-03" min="2025-11" max="2026-08" onChange={change} locale="en-GB" />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Month' });
    expect(trigger).toHaveTextContent('March 2026');
    await userEvent.click(trigger);
    await waitFor(() => expect(canvas.getByRole('button', { name: 'March 2026' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    expect(canvas.getByRole('button', { name: 'July 2026' })).toHaveFocus();
    // Past the last month it stops there.
    await userEvent.keyboard('{PageDown}');
    expect(canvas.getByRole('button', { name: 'August 2026' })).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    expect(canvas.getByRole('button', { name: 'November 2025' })).toHaveFocus();
    expect(canvas.getByRole('button', { name: 'October 2025' })).toBeDisabled();
    await userEvent.keyboard('{Enter}');
    expect(change).toHaveBeenLastCalledWith('2025-11');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
