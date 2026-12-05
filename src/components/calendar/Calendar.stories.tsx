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
