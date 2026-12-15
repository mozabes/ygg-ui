import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';
import { TimePicker } from './TimePicker';

const meta: Meta<typeof TimePicker> = {
  title: 'Components/TimePicker',
  component: TimePicker,
  argTypes: { disabled: { control: 'boolean' }, interval: { control: 'number' }, size: { control: 'select', options: ['small', 'medium', 'large'] } },
  decorators: [
    (Story) => (
      <div style={{ width: 240 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof TimePicker>;

export const Default: Story = { args: { label: 'Kick-off', defaultValue: '10:30', locale: 'en-US' } };
export const Limits: Story = { args: { label: 'Training', min: '16:00', max: '19:00', interval: 15, helpText: 'Between 4 and 7 pm', locale: 'en-US' } };
export const Disabled: Story = { args: { label: 'Kick-off', defaultValue: '10:30', disabled: true }, parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } } };

export const TestPick: Story = {
  name: 'Test: Pick from the list or type',
  render: () => (
    <form>
      <TimePicker label="Kick-off" name="at" min="09:00" max="12:00" defaultValue="10:30" locale="en-US" />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Kick-off') as HTMLInputElement;
    const sent = () => new FormData(canvasElement.querySelector('form')!).get('at');
    await userEvent.click(canvas.getByRole('button', { name: 'Choose a time' }));
    const list = await canvas.findByRole('listbox', { name: 'Times' });
    await waitFor(() => expect(document.activeElement).toBe(list));
    await expect(within(list).getAllByRole('option')).toHaveLength(7);
    await expect(within(list).getByRole('option', { selected: true })).toHaveTextContent('10:30 AM');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(sent()).toBe('11:00');
    await expect(document.activeElement).toBe(input);
    await fireEvent.change(input, { target: { value: '09:45' } });
    await expect(sent()).toBe('09:45');
  },
};
