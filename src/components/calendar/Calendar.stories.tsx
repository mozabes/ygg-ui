import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar } from './Calendar';

const meta: Meta<typeof Calendar> = { title: 'Components/Calendar', component: Calendar };
export default meta;
type Story = StoryObj<typeof Calendar>;

export const Single: Story = { args: { defaultValue: '2026-11-28' } };
export const Range: Story = { args: { mode: 'range', defaultValue: { start: '2026-11-10', end: '2026-11-18' } } };
export const MondayStart: Story = { args: { weekStartsOn: 1, locale: 'en-GB' } };
export const NoWeekends: Story = {
  args: { isDateDisabled: (d: string) => [0, 6].includes(new Date(`${d}T00:00`).getDay()) },
};

export const MonthView: StoryObj = {
  name: 'Test: Day content and labels',
  render: () => (
    <Calendar
      fill
      defaultValue="2026-03-10"
      renderDay={(date) => (date === '2026-03-12' ? <span data-testid="dot">•</span> : null)}
      dayLabel={(date) => (date === '2026-03-12' ? '2 matches' : undefined)}
      locale="en-US"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const day = canvas.getByRole('gridcell', { name: 'Thursday, March 12, 2026, 2 matches' });
    await expect(within(day).getByTestId('dot')).toBeInTheDocument();
    await userEvent.click(day);
    await expect(day).toHaveAttribute('aria-selected', 'true');
  },
};

export const TestNarrow: Story = {
  name: 'Test: Fits a narrow box',
  render: () => (
    <div data-testid="box" style={{ width: 240 }}>
      <Calendar defaultValue="2026-12-19" />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box');
    expect(box.scrollWidth).toBe(box.clientWidth);
  },
};
