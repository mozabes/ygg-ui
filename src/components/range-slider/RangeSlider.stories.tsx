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
