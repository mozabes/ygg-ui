import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NumberInput } from './NumberInput';

const meta: Meta<typeof NumberInput> = {
  title: 'Components/NumberInput',
  component: NumberInput,
  argTypes: {
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    disabled: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof NumberInput>;

function Demo(props: Partial<React.ComponentProps<typeof NumberInput>>) {
  const [value, setValue] = useState(3);
  return <NumberInput label="Quantity" value={value} onChange={setValue} {...props} />;
}

export const Default: Story = { render: () => <Demo /> };
export const WithRange: Story = { render: () => <Demo min={0} max={10} helpText="0 to 10" /> };
export const WithError: Story = { render: () => <Demo error="Must be at least 5." /> };
export const Disabled: Story = { render: () => <Demo disabled /> };
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem', maxWidth: 240 }}>
      {(['small', 'medium', 'large'] as const).map((size) => (
        <Demo key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

export const Nullable: StoryObj = {
  name: 'Test: Blank when nullable',
  render: () => <NumberInput nullable label="Weight" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('spinbutton');
    await expect(input).toHaveValue('');
    await userEvent.type(input, '12');
    await userEvent.tab();
    await expect(input).toHaveValue('12');
    await userEvent.clear(input);
    await userEvent.tab();
    await expect(input).toHaveValue('');
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }));
    await expect(input).toHaveValue('1');
  },
};

const submitted = (form: HTMLElement | null, name: string) => new FormData(form as HTMLFormElement).getAll(name);

export const TestTypedThenStepped: StoryObj = {
  name: 'Test: Steps start from what is typed, and the form gets the number',
  render: () => (
    <form>
      <NumberInput label="Price" name="price" defaultValue={0} max={5000} format={{ style: 'currency', currency: 'USD' }} locale="en-US" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '1199');
    await userEvent.keyboard('{ArrowUp}');
    await expect(input).toHaveValue('1200');
    await userEvent.tab();
    await expect(input).toHaveValue('$1,200.00');
    await expect(submitted(canvasElement.querySelector('form'), 'price')).toEqual(['1200']);
  },
};

export const TestNoError: StoryObj = {
  name: 'Test: error={false} keeps the help text',
  render: () => <NumberInput label="Guests" helpText="Up to 8" error={false} />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('spinbutton');
    await expect(input).toHaveAccessibleDescription('Up to 8');
    await expect(input).not.toHaveAttribute('aria-invalid');
  },
};

export const TestReadsLocalNumbers: StoryObj = {
  name: 'Test: Reads numbers as typed',
  render: () => (
    <>
      <NumberInput label="English" locale="en-US" defaultValue={0} />
      <NumberInput label="German" locale="de-DE" defaultValue={0} format={{}} />
      <NumberInput label="Share" locale="en-US" defaultValue={0} format={{ style: 'percent' }} />
    </>
  ),
  play: async ({ canvas }) => {
    const type = async (label: string, text: string) => {
      const input = canvas.getByLabelText<HTMLInputElement>(label);
      await userEvent.clear(input);
      await userEvent.type(input, text);
      await userEvent.tab();
      return Number(input.getAttribute('aria-valuenow'));
    };
    expect(await type('English', '1,200')).toBe(1200);
    expect(await type('English', '1,5')).toBe(1.5);
    expect(await type('English', '$1,234,567.25')).toBe(1234567.25);
    expect(await type('English', '1.200,50')).toBe(1200.5);
    expect(await type('English', '\u22125')).toBe(-5);
    expect(await type('German', '1,200')).toBe(1.2);
    expect(await type('German', '12 500,5')).toBe(12500.5);
    expect(await type('Share', '7%')).toBe(0.07);
    // Not a number: the last one comes back.
    expect(await type('English', '12abc')).toBe(-5);
  },
};

/** A phone's number pad has no minus sign, so a range below zero asks for the full keyboard. */
export const TestKeyboardForNegatives: Story = {
  name: 'Test: Keyboard for negatives',
  render: () => (
    <>
      <NumberInput label="Temperature" min={-40} max={50} defaultValue={4} />
      <NumberInput label="Players" min={1} defaultValue={4} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByLabelText('Temperature')).toHaveAttribute('inputmode', 'text');
    expect(canvas.getByLabelText('Players')).toHaveAttribute('inputmode', 'decimal');
  },
};

const scrubbed = fn();
/** Drag sideways on the number. Click to type as usual. */
export const Scrub: Story = {
  render: () => (
    <>
      <NumberInput label="Radius" scrub defaultValue={1} min={0} max={2} step={0.1} onChange={scrubbed} />
      <NumberInput label="Count" scrub defaultValue={10} />
      <NumberInput label="Distance" scrub scrubStep={5} step={0.1} defaultValue={2.5} />
    </>
  ),
  play: async ({ canvas }) => {
    const radius = canvas.getByLabelText<HTMLInputElement>('Radius');
    const count = canvas.getByLabelText<HTMLInputElement>('Count');
    const now = (el: HTMLElement) => Number(el.getAttribute('aria-valuenow'));
    const send = (el: HTMLElement, type: string, x: number, more = {}) => fireEvent(el, new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'mouse', clientX: x, ...more }));
    scrubbed.mockClear();
    await send(radius, 'pointerdown', 100);
    await send(radius, 'pointermove', 102);
    await expect(now(radius)).toBe(1);
    await send(radius, 'pointermove', 112);
    await expect(now(radius)).toBe(1.3);
    await send(radius, 'pointermove', 96);
    await expect(now(radius)).toBe(0.9);
    // Stops at the end, and comes back from there.
    await send(radius, 'pointermove', 400);
    await expect(now(radius)).toBe(2);
    await send(radius, 'pointerup', 400);
    await expect(scrubbed).toHaveBeenCalledTimes(3);
    await expect(radius).not.toHaveFocus();
    await send(radius, 'pointermove', 100);
    await expect(now(radius)).toBe(2);
    // Shift is ten at a time.
    await send(count, 'pointerdown', 100);
    await send(count, 'pointermove', 104, { shiftKey: true });
    await expect(now(count)).toBe(20);
    await send(count, 'pointerup', 104);
    // A drag can go faster than the arrow keys, and keeps the decimals.
    const distance = canvas.getByLabelText<HTMLInputElement>('Distance');
    await send(distance, 'pointerdown', 100);
    await send(distance, 'pointermove', 108);
    await expect(now(distance)).toBe(12.5);
    await send(distance, 'pointerup', 108);
    // A click types, and pressing another field keeps what was typed.
    await send(count, 'pointerdown', 100);
    await send(count, 'pointerup', 100);
    await expect(count).toHaveFocus();
    await userEvent.keyboard('42');
    await send(radius, 'pointerdown', 100);
    await expect(now(count)).toBe(42);
    await send(radius, 'pointerup', 100);
  },
};
