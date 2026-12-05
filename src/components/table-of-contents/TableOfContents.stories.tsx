import type { Meta, StoryObj } from '@storybook/react-vite';
import { TableOfContents } from './TableOfContents';

const meta: Meta<typeof TableOfContents> = {
  title: 'Components/TableOfContents',
  component: TableOfContents,
};
export default meta;
type Story = StoryObj<typeof TableOfContents>;

export const Default: Story = {
  args: {
    items: [
      { id: 'intro', label: 'Introduction' },
      { id: 'install', label: 'Installation' },
      { id: 'npm', label: 'With npm', level: 2 },
      { id: 'yarn', label: 'With yarn', level: 2 },
      { id: 'theming', label: 'Theming' },
      { id: 'omarchy', label: 'Omarchy themes', level: 2 },
    ],
  },
};
