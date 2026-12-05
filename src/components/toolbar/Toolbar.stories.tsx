import type { Meta, StoryObj } from '@storybook/react-vite';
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
