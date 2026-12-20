import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';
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

/** Android's keyboards send no key for a comma: it only shows up in the text. */
export const TestTypedComma: Story = {
  name: 'Test: Comma in the text',
  args: { label: 'Tags', onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByLabelText('Tags');
    fireEvent.change(input, { target: { value: 'red,' } });
    expect(args.onChange).toHaveBeenCalledWith(['red']);
    expect(input).toHaveValue('');
  },
};

export const TestDisabled: Story = {
  name: 'Test: Disabled keeps its tags',
  args: { label: 'Tags', defaultValue: ['red'], disabled: true },
  // Disabled text is dimmed on purpose; WCAG exempts it.
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
  play: async ({ canvas }) => {
    expect(canvas.getByText('red')).toBeInTheDocument();
    expect(canvas.queryByRole('button')).toBeNull();
  },
};
