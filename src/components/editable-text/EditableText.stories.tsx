import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Heading } from '../typography/Typography';
import { EditableText } from './EditableText';

const meta: Meta<typeof EditableText> = { title: 'Components/EditableText', component: EditableText };
export default meta;
type Story = StoryObj;

const change = fn();

export const Default: Story = { render: () => <Heading level={2}><EditableText label="Team name" defaultValue="Falcons" /></Heading> };

export const Empty: Story = { render: () => <EditableText label="Nickname" placeholder="Add a nickname" /> };

export const TestSaveAndCancel: Story = {
  name: 'Test: Save and cancel',
  render: () => <EditableText label="Team name" defaultValue="Falcons" required onChange={change} />,
  play: async ({ canvas }) => {
    change.mockClear();
    const button = () => canvas.getByRole('button', { name: /^Team name/ });
    await userEvent.click(button());
    await userEvent.keyboard('Otters{Escape}');
    expect(button()).toHaveTextContent('Falcons');
    expect(button()).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('Otters{Enter}');
    expect(button()).toHaveTextContent('Otters');
    expect(change).toHaveBeenCalledTimes(1);
    // Emptied, a required one goes back.
    await userEvent.keyboard('{Enter}{Backspace}{Enter}');
    expect(button()).toHaveTextContent('Otters');
    // Leaving saves.
    await userEvent.click(button());
    await userEvent.keyboard('Herons');
    await userEvent.tab();
    expect(button()).toHaveTextContent('Herons');
  },
};
