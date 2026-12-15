import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Toolbar, ToolbarSeparator } from './Toolbar';
import { Toggle } from '../toggle/Toggle';
import { Button } from '../button/Button';

const meta: Meta<typeof Toolbar> = { title: 'Components/Toolbar', component: Toolbar };
export default meta;
type Story = StoryObj<typeof Toolbar>;

export const Default: Story = {
  render: () => (
    <Toolbar aria-label="Formatting">
      <Toggle size="small" aria-label="Bold" tabIndex={0}>B</Toggle>
      <Toggle size="small" aria-label="Italic" tabIndex={-1}>I</Toggle>
      <Toggle size="small" aria-label="Underline" tabIndex={-1}>U</Toggle>
      <ToolbarSeparator />
      <Button size="small" variant="neutral" tabIndex={-1}>Clear</Button>
    </Toolbar>
  ),
};

export const TestOneTabStop: Story = {
  name: 'Test: One tab stop',
  render: () => (
    <>
      <Toolbar aria-label="Formatting">
        <Button size="small">Bold</Button>
        <Button size="small">Italic</Button>
        <input aria-label="Size" defaultValue="12" size={4} />
      </Toolbar>
      <button>After</button>
    </>
  ),
  play: async ({ canvas }) => {
    const button = (name: string) => canvas.getByRole('button', { name });
    await userEvent.tab();
    expect(button('Bold')).toHaveFocus();
    await userEvent.tab();
    expect(button('After')).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    const size = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Size' });
    expect(size).toHaveFocus();
    // Inside the text the arrows are the caret's; from its start, Left leaves.
    size.setSelectionRange(1, 1);
    await userEvent.keyboard('{ArrowLeft}');
    expect(size).toHaveFocus();
    size.setSelectionRange(0, 0);
    await userEvent.keyboard('{ArrowLeft}');
    expect(button('Italic')).toHaveFocus();
    // Tab comes back to where you were.
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    expect(button('Italic')).toHaveFocus();
  },
};
