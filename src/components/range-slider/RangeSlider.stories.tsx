import type { Meta, StoryObj } from '@storybook/react-vite';
import { RangeSlider } from './RangeSlider';

const meta: Meta<typeof RangeSlider> = { title: 'Components/RangeSlider', component: RangeSlider, decorators: [(S) => <div style={{ width: '20rem' }}><S /></div>] };
export default meta;
type Story = StoryObj<typeof RangeSlider>;

export const Default: Story = { args: { label: 'Price', defaultValue: [20, 80], format: (n: number) => `$${n}` } };
export const Stepped: Story = { args: { label: 'Year', min: 1990, max: 2026, defaultValue: [2000, 2020], minGap: 1 } };
