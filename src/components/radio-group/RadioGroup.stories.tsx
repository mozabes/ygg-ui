import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { RadioGroup } from './RadioGroup';

const meta: Meta<typeof RadioGroup> = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  argTypes: {
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    disabled: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof RadioGroup>;

const OPTIONS = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly', helpText: 'Billed on the 1st.' },
  { value: 'yearly', label: 'Yearly' },
];

function Demo(props: Partial<React.ComponentProps<typeof RadioGroup>>) {
  const [value, setValue] = useState('monthly');
  return (
    <RadioGroup
      name="cadence"
      label="Billing cadence"
      options={OPTIONS}
      value={value}
      onChange={setValue}
      {...props}
    />
  );
}

export const Default: Story = { render: () => <Demo /> };
export const Disabled: Story = { render: () => <Demo disabled /> };
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {(['small', 'medium', 'large'] as const).map((size) => (
        <Demo key={size} size={size} label={size} />
      ))}
    </div>
  ),
};
