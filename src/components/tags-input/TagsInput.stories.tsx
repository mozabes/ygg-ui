import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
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
export const Disabled: Story = {
  render: () => <Demo disabled />,
  // WCAG 1.4.3 exempts text that is part of an inactive control; axe can't tell, so skip contrast here.
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
};

const refused = fn();

export const TestFormAndReject: StoryObj = {
  name: 'Test: Submits one entry per tag, and a refused tag stays to be fixed',
  render: () => (
    <form>
      <TagsInput label="Emails" name="email" defaultValue={['a@x.io']} validate={(t) => t.includes('@')} onReject={refused} />
    </form>
  ),
  play: async ({ canvasElement }) => {
    refused.mockClear();
    const input = within(canvasElement).getByRole('textbox');
    await userEvent.type(input, 'b@x.io{Enter}nope{Enter}');
    await expect(input).toHaveValue('nope');
    await expect(refused).toHaveBeenCalledWith('nope', 'invalid');
    await expect(new FormData(canvasElement.querySelector('form')!).getAll('email')).toEqual(['a@x.io', 'b@x.io']);
  },
};
