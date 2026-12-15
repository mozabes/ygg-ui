import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NavigationMenu } from './NavigationMenu';

const meta: Meta<typeof NavigationMenu> = {
  title: 'Components/NavigationMenu',
  component: NavigationMenu,
};
export default meta;
type Story = StoryObj<typeof NavigationMenu>;

export const Default: Story = {
  args: {
    items: [
      { label: 'Overview', href: '#' },
      {
        label: 'Components',
        items: [
          { label: 'Button', href: '#' },
          { label: 'Table', href: '#' },
          { label: 'Dialog', href: '#' },
        ],
      },
      {
        label: 'Tokens',
        items: [
          { label: 'Colours', href: '#' },
          { label: 'Spacing', href: '#' },
        ],
      },
    ],
  },
};

export const TestDropdown: Story = {
  name: 'Test: Dropdown',
  args: {
    'aria-label': 'Site',
    items: [
      { label: 'Overview', href: '#overview' },
      { label: 'Docs', items: [{ label: 'Tokens', href: '#tokens', description: 'Colours, spacing and type' }] },
    ],
  },
  play: async ({ canvas }) => {
    expect(canvas.getByRole('link', { name: 'Overview' })).toHaveAttribute('href', '#overview');
    await userEvent.click(canvas.getByRole('button', { name: 'Docs' }));
    const item = await canvas.findByRole('menuitem', { name: /Tokens/ });
    expect(item).toHaveAttribute('href', '#tokens');
    await waitFor(() => expect(canvas.getByText('Colours, spacing and type')).toBeVisible());
    await waitFor(() => expect(item).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.queryByRole('menuitem')).toBeNull());
  },
};
