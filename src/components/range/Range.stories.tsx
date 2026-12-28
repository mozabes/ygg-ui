import React, { useState } from 'react';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Range } from './Range';
import { useHotkeys } from '../../hooks/useHotkeys';

const meta: Meta<typeof Range> = {
  title: 'Components/Range',
  component: Range,
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    tooltip: {
      control: 'select',
      options: ['top', 'bottom', 'none'],
    },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Range>;

export const Default: Story = {
  args: {
    value: 50,
    label: 'Volume',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole('slider', { name: 'Volume' });
    expect(slider).toBeInTheDocument();
    expect(slider).toHaveValue('50');
    expect(slider).not.toBeDisabled();
  },
};

export const WithHelpText: Story = {
  args: {
    value: 75,
    label: 'Brightness',
    helpText: 'Adjust the display brightness.',
  },
};

export const TooltipBottom: Story = {
  args: {
    value: 30,
    label: 'Opacity',
    tooltip: 'bottom',
  },
};

export const NoTooltip: Story = {
  args: {
    value: 60,
    label: 'Speed',
    tooltip: 'none',
  },
};

export const Disabled: Story = {
  args: {
    value: 40,
    label: 'Locked',
    disabled: true,
  },
  parameters: {
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
};

export const CustomRange: Story = {
  args: {
    value: 5,
    label: 'Rating (1–10)',
    min: 1,
    max: 10,
    step: 1,
  },
};

export const Interactive: Story = {
  render: () => {
    const [value, setValue] = useState(50);
    return (
      <div style={{ maxWidth: 400 }}>
        <Range
          label={`Value: ${value}`}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
        />
      </div>
    );
  },
};

export const TestShowValue: Story = {
  name: 'Test: The number beside the label',
  args: { label: 'Fog', min: 0, max: 1, step: 0.01, defaultValue: 0.5, value: undefined, showValue: true, format: (v) => v.toFixed(2) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The number is on screen but stays out of the slider's name.
    const slider = canvas.getByRole('slider', { name: 'Fog' });
    await expect(canvas.getByText('0.50')).toBeVisible();
    await expect(slider).toHaveAttribute('aria-valuetext', '0.50');
    await expect(canvasElement.querySelector('output')).toBeNull();
  },
};

const hidePanel = fn();
const nextSong = fn();
function Shortcuts() {
  useHotkeys({ p: hidePanel, arrowright: nextSong });
  return <><Range label="Volume" /><input aria-label="Name" /></>;
}
export const TestShortcuts: Story = {
  name: 'Test: A focused slider keeps its arrows, not your letter shortcuts',
  render: () => <Shortcuts />,
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('slider').focus();
    await userEvent.keyboard('p{ArrowRight}');
    await expect(hidePanel).toHaveBeenCalledTimes(1);
    await expect(nextSong).not.toHaveBeenCalled();
    canvas.getByLabelText('Name').focus();
    await userEvent.keyboard('p');
    await expect(hidePanel).toHaveBeenCalledTimes(1);
  },
};

const undo = fn();
const redo = fn();
function UndoKeys() {
  useHotkeys({ 'mod+z': undo, 'mod+shift+z': redo });
  return <Range label="Volume" />;
}
export const TestShiftedShortcuts: Story = {
  name: 'Test: A letter shortcut without shift ignores the same letter with it',
  render: () => <UndoKeys />,
  play: async ({ userEvent }) => {
    await userEvent.keyboard('{Control>}{Shift>}Z{/Shift}{/Control}');
    await expect(undo).not.toHaveBeenCalled();
    await expect(redo).toHaveBeenCalledTimes(1);
  },
};

export const TestTouch: Story = {
  name: 'Test: A tap or drag anywhere on the track moves it, a scroll does not',
  args: { label: 'Fog', value: undefined, defaultValue: 0, onChange: fn() },
  play: async ({ canvas, args }) => {
    const slider = canvas.getByRole('slider', { name: 'Fog' });
    const box = slider.getBoundingClientRect();
    const at = (share: number) => ({ pointerId: 5, pointerType: 'touch', button: 0, bubbles: true, clientX: box.left + box.width * share, clientY: box.top + 2 });
    await expect(box.height).toBeGreaterThanOrEqual(24);

    fireEvent.pointerDown(slider, at(0.5));
    await expect(slider).toHaveValue('0');
    fireEvent.pointerCancel(slider, at(0.5));
    await expect(args.onChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(slider, at(0.5));
    fireEvent.pointerUp(slider, at(0.5));
    await expect(slider).toHaveValue('50');

    fireEvent.pointerDown(slider, at(0.2));
    fireEvent.pointerMove(slider, at(1));
    await expect(slider).toHaveValue('100');
    fireEvent.pointerUp(slider, at(1));
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

/** Drag the track, or type the number. */
export const Editable: Story = {
  args: { label: 'Speed', defaultValue: 0.5, min: 0, max: 2, step: 0.01, editable: true, onValueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Speed, typed' });
    await userEvent.click(field);
    await userEvent.keyboard('1.234{Enter}');
    expect(args.onValueChange).toHaveBeenLastCalledWith(1.234);
    expect(field).toHaveValue('1.234');
    await userEvent.click(field);
    await userEvent.keyboard('50{Enter}');
    expect(args.onValueChange).toHaveBeenLastCalledWith(2);
    fireEvent.change(canvas.getByRole('slider', { name: 'Speed' }), { target: { value: '0.25' } });
    expect(args.onValueChange).toHaveBeenLastCalledWith(0.25);
    await userEvent.click(field);
    await userEvent.keyboard('nonsense{Enter}');
    expect(field).toHaveValue('0.25');
  },
};
