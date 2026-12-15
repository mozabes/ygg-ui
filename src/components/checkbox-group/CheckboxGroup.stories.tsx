import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { CheckboxGroup } from './CheckboxGroup';

const meta: Meta<typeof CheckboxGroup> = {
  title: 'Components/CheckboxGroup',
  component: CheckboxGroup,
  argTypes: {
    size: { control: 'select', options: ['small', 'medium', 'large'] },
    disabled: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof CheckboxGroup>;

const OPTIONS = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS', helpText: 'Standard rates apply.' },
  { value: 'push', label: 'Push notifications' },
];

function Demo(props: Partial<React.ComponentProps<typeof CheckboxGroup>>) {
  const [value, setValue] = useState<string[]>(['email']);
  return <CheckboxGroup name="channels" label="Notify me by" options={OPTIONS} value={value} onChange={setValue} {...props} />;
}

export const Default: Story = { render: () => <Demo /> };
export const Disabled: Story = {
  render: () => <Demo disabled />,
  // WCAG 1.4.3 exempts text that is part of an inactive control; axe can't tell, so skip contrast here.
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
};

export const TestToggles: Story = {
  name: 'Test: Toggles',
  args: { name: 'channels', label: 'Notify me by', options: OPTIONS, defaultValue: ['email'], onChange: fn() },
  render: (args) => (
    <form data-testid="form">
      <CheckboxGroup {...args} />
    </form>
  ),
  play: async ({ canvas, args }) => {
    expect(canvas.getByRole('group', { name: 'Notify me by' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Push notifications' }));
    expect(args.onChange).toHaveBeenLastCalledWith(['email', 'push']);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Email' }));
    expect(args.onChange).toHaveBeenLastCalledWith(['push']);
    expect(new FormData(canvas.getByTestId<HTMLFormElement>('form')).getAll('channels')).toEqual(['push']);
  },
};
