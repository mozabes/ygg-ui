import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchInput } from './SearchInput';

const meta: Meta<typeof SearchInput> = {
  title: 'Components/SearchInput',
  component: SearchInput,
  argTypes: {
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    disabled: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof SearchInput>;

function Demo(props: Partial<React.ComponentProps<typeof SearchInput>>) {
  const [value, setValue] = useState('');
  return (
    <div style={{ maxWidth: 320 }}>
      <SearchInput label="Search" value={value} onChange={(e) => setValue(e.target.value)} {...props} />
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };
export const Disabled: Story = { render: () => <Demo disabled /> };
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      {(['small', 'medium', 'large'] as const).map((size) => (
        <Demo key={size} size={size} label={size} />
      ))}
    </div>
  ),
};
