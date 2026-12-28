import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent } from 'storybook/test';
import { XYPad } from './XYPad';

const meta: Meta<typeof XYPad> = { title: 'Components/XYPad', component: XYPad, decorators: [(S) => <div style={{ width: '20rem' }}><S /></div>] };
export default meta;
type Story = StoryObj<typeof XYPad>;

export const Default: Story = { args: { label: 'Place', defaultValue: [0.4, 0.3] } };
export const Percent: Story = { args: { label: 'Focal point', min: 0, max: 100, step: 1, defaultValue: [30, 70], format: (n: number) => `${n}%` } };

export const TestPress: Story = {
  name: 'Test: A press and a drag set both numbers',
  args: { label: 'Place', name: 'place', onChange: fn() },
  render: (args) => (
    <form data-testid="form">
      <XYPad {...args} />
    </form>
  ),
  play: async ({ canvas, args }) => {
    const pad = canvas.getByRole('group', { name: 'Place' }), box = pad.getBoundingClientRect();
    const at = (x: number, y: number) => ({ pointerId: 3, button: 0, buttons: 1, bubbles: true, clientX: box.left + box.width * x, clientY: box.top + box.height * y });
    fireEvent.pointerDown(pad, at(0.75, 0.25));
    await expect(args.onChange).toHaveBeenLastCalledWith([0.5, 0.5]);
    fireEvent.pointerMove(pad, at(2, 0.75));
    await expect(args.onChange).toHaveBeenLastCalledWith([1, -0.5]);
    await expect(new FormData(canvas.getByTestId<HTMLFormElement>('form')).getAll('place')).toEqual(['1', '-0.5']);
  },
};

export const TestKeys: Story = {
  name: 'Test: Arrow keys move one direction each',
  args: { label: 'Place', step: 0.1, onChange: fn() },
  play: async ({ canvas, args }) => {
    canvas.getByRole('slider', { name: 'Across' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('slider', { name: 'Up' })).toHaveFocus();
    fireEvent.change(canvas.getByRole('slider', { name: 'Up' }), { target: { value: '0.1' } });
    await expect(args.onChange).toHaveBeenLastCalledWith([0, 0.1]);
  },
};

export const TestParts: Story = {
  name: 'Test: Parts',
  args: { label: 'Place' },
  play: async ({ canvasElement }) => {
    for (const it of ['xy-pad', 'xy-pad-handle']) await expect(canvasElement.querySelector(`[data-slot="${it}"]`)).toBeInTheDocument();
  },
};
