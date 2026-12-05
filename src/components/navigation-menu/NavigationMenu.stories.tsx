import type { Meta, StoryObj } from '@storybook/react-vite';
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
