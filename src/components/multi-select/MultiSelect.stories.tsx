import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { MultiSelect } from './MultiSelect';

const players = [
  { value: 'ada', label: 'Ada', description: 'Keeper' },
  { value: 'bo', label: 'Bo', description: 'Defender' },
  { value: 'cleo', label: 'Cleo', description: 'Midfield' },
  { value: 'dev', label: 'Dev', description: 'Midfield' },
  { value: 'eli', label: 'Eli', description: 'Out injured', disabled: true },
];

const meta: Meta<typeof MultiSelect> = {
  title: 'Components/MultiSelect',
  component: MultiSelect,
  argTypes: { disabled: { control: 'boolean' }, clearable: { control: 'boolean' }, size: { control: 'select', options: ['small', 'medium', 'large'] } },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof MultiSelect>;

export const Default: Story = { args: { label: 'Starting', options: players, placeholder: 'Add players', defaultValue: ['ada', 'cleo'], clearable: true } };
export const WithLimit: Story = { args: { label: 'Captains', options: players, max: 2, defaultValue: ['bo'], helpText: 'Two at most' } };
export const Disabled: Story = {
  args: { label: 'Starting', options: players, defaultValue: ['ada'], disabled: true },
  // WCAG 1.4.3 exempts text that is part of an inactive control; axe can't tell, so skip contrast here.
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
};

export const TestKeyboard: Story = {
  name: 'Test: Filter, add, remove and submit',
  render: () => (
    <form>
      <MultiSelect label="Starting" name="player" options={players} max={3} />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Starting' });
    const sent = () => new FormData(canvasElement.querySelector('form')!).getAll('player');
    await userEvent.click(input);
    await userEvent.type(input, 'cl{Enter}');
    // Stays open, with the filter cleared, for the next one.
    await expect(input).toHaveValue('');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.type(input, 'ad{Enter}');
    await expect(sent()).toEqual(['cleo', 'ada']);
    await userEvent.click(canvas.getByRole('option', { name: /Bo/ }));
    await expect(sent()).toEqual(['cleo', 'ada', 'bo']);
    // At the limit: no more can be added, but any can be taken out.
    await expect(canvas.getByRole('option', { name: /Dev/ })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(canvas.getByRole('option', { name: /Ada/ }));
    await expect(sent()).toEqual(['cleo', 'bo']);
    await userEvent.keyboard('{Backspace}');
    await expect(sent()).toEqual(['cleo']);
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Cleo' }));
    await expect(sent()).toEqual([]);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(input).toHaveAttribute('aria-expanded', 'false'));
  },
};
