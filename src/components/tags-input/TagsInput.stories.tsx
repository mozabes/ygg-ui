import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TagsInput } from './TagsInput';

const meta: Meta<typeof TagsInput> = {
  title: 'Components/TagsInput',
  component: TagsInput,
  argTypes: { disabled: { control: 'boolean' } },
};
export default meta;
type Story = StoryObj<typeof TagsInput>;

function Demo(props: Partial<React.ComponentProps<typeof TagsInput>>) {
  const [value, setValue] = useState(['design', 'tokens']);
  return (
    <div style={{ maxWidth: 360 }}>
      <TagsInput label="Topics" value={value} onChange={setValue} {...props} />
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };
export const Disabled: Story = { render: () => <Demo disabled /> };
