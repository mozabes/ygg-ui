import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { RangeSlider } from './RangeSlider';

const meta: Meta<typeof RangeSlider> = { title: 'Components/RangeSlider', component: RangeSlider, decorators: [(S) => <div style={{ width: '20rem' }}><S /></div>] };
export default meta;
type Story = StoryObj<typeof RangeSlider>;

export const Default: Story = { args: { label: 'Price', defaultValue: [20, 80], format: (n: number) => `$${n}` } };
export const Stepped: Story = { args: { label: 'Year', min: 1990, max: 2026, defaultValue: [2000, 2020], minGap: 1 } };

export const TestKeepsOrder: Story = {
  name: 'Test: Keeps order',
  args: { label: 'Price', name: 'price', defaultValue: [20, 40], minGap: 10, onChange: fn() },
  render: (args) => (
    <form data-testid="form">
      <RangeSlider {...args} />
    </form>
  ),
  play: async ({ canvas, args }) => {
    expect(canvas.getByRole('group', { name: 'Price' })).toBeInTheDocument();
    fireEvent.change(canvas.getByRole('slider', { name: 'Minimum' }), { target: { value: '90' } });
    expect(args.onChange).toHaveBeenLastCalledWith([30, 40]);
    fireEvent.change(canvas.getByRole('slider', { name: 'Maximum' }), { target: { value: '0' } });
    expect(args.onChange).toHaveBeenLastCalledWith([30, 40]);
    expect(new FormData(canvas.getByTestId<HTMLFormElement>('form')).getAll('price')).toEqual(['30', '40']);
  },
};

export const TestPress: Story = {
  name: 'Test: A press on the track moves the nearer handle',
  args: { label: 'Price', defaultValue: [20, 80] },
  play: async ({ canvas }) => {
    const low = canvas.getByRole('slider', { name: 'Minimum' });
    const high = canvas.getByRole('slider', { name: 'Maximum' });
    const box = low.getBoundingClientRect();
    const y = box.top + box.height / 2;
    const track = document.elementFromPoint(box.left + box.width / 2, y)!;
    const at = (share: number, pointerType = 'touch') => ({ pointerId: 5, pointerType, button: 0, bubbles: true, clientX: box.left + box.width * share, clientY: y });
    const press = (from: number, to = from, type = 'touch') => {
      fireEvent.pointerDown(track, at(from, type));
      if (to !== from) fireEvent.pointerMove(track, at(to, type));
      fireEvent.pointerUp(track, at(to, type));
    };

    press(0.5, 0.5, 'mouse');
    await expect(high).toHaveValue('50');
    await expect(high).toHaveFocus();
    press(0);
    await expect(low).toHaveValue('0');
    press(0, 0.5);
    await expect(low).toHaveValue('50');
    // Both handles are now at 50: the way it moves picks the one to take.
    press(0.5, 1);
    await expect(low).toHaveValue('50');
    await expect(high).toHaveValue('100');
  },
};
