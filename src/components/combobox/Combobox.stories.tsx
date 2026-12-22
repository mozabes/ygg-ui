import React, { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Combobox } from './Combobox';

const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'dragon-fruit', label: 'Dragon Fruit' },
  { value: 'elderberry', label: 'Elderberry' },
  { value: 'fig', label: 'Fig' },
  { value: 'grape', label: 'Grape' },
];

const meta: Meta<typeof Combobox> = {
  title: 'Components/Combobox',
  component: Combobox,
  argTypes: {
    disabled: { control: 'boolean' },
    clearable: { control: 'boolean' },
  },
  decorators: [
    (Story) => (
      <div style={{ padding: '2rem', maxWidth: '320px' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Combobox>;

export const Default: Story = {
  args: {
    options: fruits,
    placeholder: 'Select a fruit...',
  },
};

export const WithLabel: Story = {
  args: {
    options: fruits,
    label: 'Favourite Fruit',
    helpText: 'Pick the fruit you enjoy most.',
    placeholder: 'Select a fruit...',
  },
};

export const Clearable: Story = {
  args: {
    options: fruits,
    label: 'Fruit',
    placeholder: 'Select a fruit...',
    clearable: true,
    value: 'banana',
  },
};

export const Disabled: Story = {
  args: {
    options: fruits,
    label: 'Fruit',
    placeholder: 'Select a fruit...',
    disabled: true,
  },
};

export const TestInteractive: Story = {
  name: 'Test: Interactive',
  render: () => {
    const [selected, setSelected] = useState('');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Combobox
          options={fruits}
          label="Favourite Fruit"
          placeholder="Select a fruit..."
          clearable
          value={selected}
          onChange={(v) => setSelected(v)}
        />
        <div
          style={{
            fontSize: '0.875rem',
            color: 'var(--ygg-text-muted)',
          }}
        >
          {selected
            ? `Selected: ${fruits.find((f) => f.value === selected)?.label ?? selected}`
            : 'Nothing selected'}
        </div>
      </div>
    );
  },
};

export const Interactive: Story = { ...TestInteractive, name: undefined, play: undefined };

export const TestReopensAndSubmits: Story = {
  name: 'Test: Clicking reopens it, and the form gets the value',
  render: () => (
    <form>
      <Combobox label="Fruit" name="fruit" options={fruits} />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'dragon');
    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveValue('Dragon Fruit');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(new FormData(canvasElement.querySelector('form')!).get('fruit')).toBe('dragon-fruit');
    // Still focused: a click has to open it all the same, on the text or the chevron.
    await userEvent.click(input);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const chevron = canvasElement.querySelector('[data-slot="combobox-icon"]')!;
    await userEvent.click(chevron);
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(chevron);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
  },
};

const cities = ['Lima', 'Lisbon', 'London', 'Lyon', 'Oslo'].map((label) => ({ value: label.toLowerCase(), label }));

/** Options from a server: fetch in `onQueryChange`, turn the built-in filter off, and show `loading` meanwhile. */
export const FromServer: Story = {
  render: () => {
    const [options, setOptions] = useState<typeof cities>([]);
    const [loading, setLoading] = useState(false);
    const [city, setCity] = useState('');
    const latest = useRef(0);
    const search = (q: string) => {
      const call = ++latest.current;
      setLoading(true);
      setTimeout(() => {
        if (call !== latest.current) return;
        setOptions(cities.filter((c) => c.label.toLowerCase().startsWith(q.toLowerCase())));
        setLoading(false);
      }, 200);
    };
    return <Combobox label="City" options={options} filter={false} loading={loading} onQueryChange={search} value={city} onChange={setCity} emptyText="Type a city" />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.type(input, 'lon');
    await expect(canvas.getByText('Loading…')).toBeInTheDocument();
    await userEvent.click(await canvas.findByRole('option', { name: 'London' }));
    await expect(input).toHaveValue('London');
    // The next results don't hold London; the field still does.
    await userEvent.clear(input);
    await userEvent.type(input, 'os');
    await canvas.findByRole('option', { name: 'Oslo' });
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('London');
  },
};
