import React, { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from './Select';

const meta: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {
  args: {
    label: 'Sort by',
    children: (
      <>
        <option value="1">Option 1</option>
        <option value="2">Option 2</option>
        <option value="3">Option 3</option>
      </>
    ),
  },
};

export const WithLabel: Story = {
  args: {
    label: 'Favorite fruit',
    placeholder: 'Select a fruit...',
    children: (
      <>
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
        <option value="cherry">Cherry</option>
      </>
    ),
  },
};

export const WithHelpText: Story = {
  args: {
    label: 'Country',
    helpText: 'Select your country of residence.',
    children: (
      <>
        <option value="us">United States</option>
        <option value="uk">United Kingdom</option>
        <option value="ca">Canada</option>
      </>
    ),
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled',
    disabled: true,
    value: 'locked',
    children: <option value="locked">Locked option</option>,
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Select size="small" label="Small">
        <option>Option A</option>
        <option>Option B</option>
      </Select>
      <Select size="medium" label="Medium">
        <option>Option A</option>
        <option>Option B</option>
      </Select>
      <Select size="large" label="Large">
        <option>Option A</option>
        <option>Option B</option>
      </Select>
    </div>
  ),
};

export const Interactive: Story = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <Select
        label="Interactive"
        helpText={value ? `Selected: ${value}` : 'Nothing selected'}
        placeholder="Pick one..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      >
        <option value="react">React</option>
        <option value="vue">Vue</option>
        <option value="svelte">Svelte</option>
      </Select>
    );
  },
};

const seasons = (
  <>
    <option value="2027-spring">Spring 2027</option>
    <option value="2026-fall">Fall 2026</option>
    <option value="2026-spring">Spring 2026</option>
    <option value="2025-fall" disabled>
      Fall 2025 (archived)
    </option>
  </>
);

/**
 * In browsers with `appearance: base-select` (Chrome 135+, Safari 27+, with a fine pointer) the
 * open list is themed from the tokens: switch the Storybook theme and open it. Elsewhere it is
 * the native picker.
 */
export const ThemedList: Story = {
  args: { label: 'Season', defaultValue: '2026-fall', children: seasons },
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', { name: 'Season' });
    if (!CSS.supports('appearance', 'base-select')) return;
    await expect(getComputedStyle(select).appearance).toBe('base-select');
    // Keyboard still works natively.
    select.focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect((select as HTMLSelectElement).value).not.toBe(''));
  },
};

/** Content-width, Button-style trigger for toolbars and page headers. */
export const InlineButton: Story = {
  args: { variant: 'button', inline: true, size: 'small', 'aria-label': 'Season', defaultValue: '2027-spring', children: seasons },
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', { name: 'Season' });
    const field = select.closest('div')!.parentElement!;
    await expect(field.getBoundingClientRect().width).toBeLessThan(canvasElement.getBoundingClientRect().width / 2);
  },
};

export const InlineNextToTitle: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--ygg-spacing-small)', maxWidth: 360 }}>
      <strong style={{ fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-text-strong)' }}>Season stats</strong>
      <Select variant="button" inline size="small" aria-label="Season" defaultValue="2027-spring">
        {seasons}
      </Select>
    </div>
  ),
};

export const TestParts: Story = {
  name: 'Test: Parts',
  render: () => (
    <>
      <Select label="Season" helpText="Pick one">
        {seasons}
      </Select>
      <Select label="Team" error="Required">
        {seasons}
      </Select>
    </>
  ),
  play: async ({ canvasElement }) => {
    const names = [...canvasElement.querySelectorAll('[data-slot]')].map((el) => el.getAttribute('data-slot'));
    const field = ['select', 'select-label', 'select-control', 'select-input', 'select-icon'];
    await expect(names).toEqual([...field, 'select-help', ...field, 'select-error']);
    await expect(within(canvasElement).getByRole('combobox', { name: 'Season' })).toHaveAttribute('data-slot', 'select-input');
  },
};

/** A grid can stretch the field taller than its text, and a column can be narrower than the option. */
export const TestStretchedAndNarrow: Story = {
  name: 'Test: Stretched and narrow',
  render: () => (
    <div style={{ display: 'grid', gap: 16, width: 180 }}>
      <div style={{ display: 'grid', height: 64 }}>
        <Select aria-label="Stretched">{seasons}</Select>
      </div>
      <div style={{ width: 110 }}>
        <Select aria-label="Narrow">
          <option>A rather long option name</option>
        </Select>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [stretched, narrow] = [...canvasElement.querySelectorAll('select')];
    // Only the themed (base-select) form lays its text out as a flex row.
    if (getComputedStyle(stretched).appearance !== 'base-select') return;
    await expect(getComputedStyle(stretched).alignItems).toBe('center');
    await expect(narrow.getBoundingClientRect().height).toBeLessThan(40);
  },
};
