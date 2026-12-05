import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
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
        <div style={{ fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-color-neutral-200, hsl(240 5% 84%))' }}>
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
