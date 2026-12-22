import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { DatePicker, DateRangePicker } from './DatePicker';

const meta: Meta<typeof DatePicker> = {
  title: 'Components/DatePicker',
  component: DatePicker,
  argTypes: {
    value: { control: 'text' },
    disabled: { control: 'boolean' },
    min: { control: 'text' },
    max: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<typeof DatePicker>;

export const Default: Story = {};

export const WithLabel: Story = {
  args: {
    label: 'Appointment date',
    helpText: 'Select a date for your appointment',
    placeholder: 'Choose a date',
  },
};

export const WithMinMax: Story = {
  render: () => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const maxDate = new Date(today);
    maxDate.setMonth(maxDate.getMonth() + 3);
    const maxStr = `${maxDate.getFullYear()}-${String(maxDate.getMonth() + 1).padStart(2, '0')}-${String(maxDate.getDate()).padStart(2, '0')}`;
    return (
      <DatePicker
        label="Available dates"
        helpText={`Selectable from ${todayStr} to ${maxStr}`}
        min={todayStr}
        max={maxStr}
        placeholder="Select a date"
      />
    );
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled date picker',
    disabled: true,
    placeholder: 'Not available',
  },
  parameters: {
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
};

export const TestControlled: Story = {
  name: 'Test: Controlled',
  render: () => {
    const [date, setDate] = useState<string>('');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <DatePicker
          label="Select date"
          value={date || undefined}
          onChange={setDate}
          placeholder="Pick a date"
        />
        <div style={{ fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-body-color)' }}>
          Selected: <strong>{date || 'none'}</strong>
        </div>
      </div>
    );
  },
};

export const Controlled: Story = { ...TestControlled, name: undefined, play: undefined };

export const DateRange: StoryObj<typeof DateRangePicker> = {
  render: () => <DateRangePicker label="Trip" />,
};

export const TestProps: StoryObj = {
  name: 'Test: ref and native props reach the button',
  render: () => <DatePicker label="Day" defaultValue="2026-03-10" locale="en-US" data-testid="day" ref={(el) => { el?.setAttribute('data-ref', el.tagName); }} />,
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByTestId('day');
    await expect(button).toHaveAttribute('data-ref', 'BUTTON');
    await expect(button).toHaveTextContent('Mar 10, 2026');
  },
};

/** The header's menus jump to any month and year. `clearable` adds a button that empties it. */
export const JumpAndClear: StoryObj = {
  render: () => <DatePicker label="Founded" defaultValue="2026-03-10" locale="en-US" clearable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Founded' }));
    await userEvent.selectOptions(await canvas.findByRole('combobox', { name: 'Year' }), '1988');
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Month' }), 'June');
    await userEvent.click(canvasElement.querySelector('[data-date="1988-06-15"]')!);
    const button = canvas.getByRole('button', { name: 'Founded' });
    await expect(button).toHaveTextContent('Jun 15, 1988');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(button).toHaveTextContent('Select a date');
  },
};

/** For a date people know, such as a birthday. */
export const Editable: StoryObj = {
  render: () => (
    <form>
      <DatePicker label="Birthday" name="born" editable max="2026-12-31" locale="en-US" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Birthday' });
    const born = () => new FormData(canvasElement.querySelector('form')!).get('born');
    for (const [typed, iso] of [['3/10/1990', '1990-03-10'], ['11 feb 1991', '1991-02-11'], ['1992-01-05', '1992-01-05'], ['Jul 4, 93', '2093-07-04']] as const) {
      await userEvent.clear(input);
      await userEvent.type(input, typed);
      await userEvent.tab();
      if (iso <= '2026-12-31') await expect(born()).toBe(iso);
      else await expect(input).toHaveAccessibleDescription(/can’t be chosen/);
    }
    await userEvent.clear(input);
    await userEvent.type(input, '31/31/2020');
    await userEvent.tab();
    await expect(input).toHaveAccessibleDescription('“31/31/2020” is not a date');
    await expect(input).toHaveValue('31/31/2020');
    await userEvent.clear(input);
    await userEvent.tab();
    await expect(born()).toBe('');
  },
};

export const TestOpensOnTheDay: Story = {
  name: 'Test: Opens with the keyboard on the day',
  render: () => <DatePicker label="Day" defaultValue="2026-03-10" locale="en-GB" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Day' }));
    await waitFor(() => expect(canvas.getAllByRole('gridcell', { name: '10' })[0]).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Day' })).toHaveFocus());
    expect(canvas.getByRole('button', { name: 'Day' })).toHaveTextContent('11 Mar 2026');
  },
};
