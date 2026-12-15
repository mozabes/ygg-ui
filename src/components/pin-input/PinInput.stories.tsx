import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent } from 'storybook/test';
import { PinInput } from './PinInput';

const meta: Meta<typeof PinInput> = {
  title: 'Components/PinInput',
  component: PinInput,
  argTypes: {
    length: { control: 'number' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof PinInput>;

function Demo(props: Partial<React.ComponentProps<typeof PinInput>>) {
  const [value, setValue] = useState('');
  return <PinInput value={value} onChange={setValue} {...props} />;
}

export const Default: Story = { render: () => <Demo /> };
export const FourDigit: Story = { render: () => <Demo length={4} /> };
export const Error: Story = { render: () => <Demo error /> };
export const Disabled: Story = { render: () => <Demo disabled /> };

export const TestTyping: Story = {
  name: 'Test: Typing',
  args: { length: 4, numeric: true, name: 'code', 'aria-label': 'Code', onChange: fn(), onComplete: fn() },
  render: (args) => (
    <form data-testid="form">
      <PinInput {...args} />
    </form>
  ),
  play: async ({ canvas, args }) => {
    const boxes = canvas.getAllByRole<HTMLInputElement>('textbox');
    const shown = () => boxes.map((b) => b.value);
    await userEvent.click(boxes[0]);
    await userEvent.keyboard('1a2');
    expect(shown()).toEqual(['1', '2', '', '']);
    expect(boxes[2]).toHaveFocus();
    await userEvent.keyboard('34');
    expect(args.onComplete).toHaveBeenCalledWith('1234');
    expect(new FormData(canvas.getByTestId<HTMLFormElement>('form')).get('code')).toBe('1234');

    // Clearing one in the middle leaves the rest where they are.
    boxes[1].focus();
    await userEvent.keyboard('{Backspace}');
    expect(shown()).toEqual(['1', '', '3', '4']);
    await userEvent.keyboard('9');
    expect(args.onComplete).toHaveBeenLastCalledWith('1934');

    boxes[0].focus();
    await userEvent.paste('56-78');
    expect(shown()).toEqual(['5', '6', '7', '8']);
  },
};

/** A phone puts the whole texted code in the first box at once. */
export const TestAutofill: Story = {
  name: 'Test: One-time code',
  args: { length: 6, numeric: true, 'aria-label': 'Code', onComplete: fn() },
  play: async ({ canvas, args }) => {
    fireEvent.change(canvas.getAllByRole('textbox')[0], { target: { value: '493021' } });
    expect(args.onComplete).toHaveBeenCalledWith('493021');
  },
};
