import { expect, userEvent, within } from 'storybook/test';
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
