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
