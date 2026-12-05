import type { Meta, StoryObj } from '@storybook/react-vite';
import { TreeView } from './TreeView';

const meta: Meta<typeof TreeView> = { title: 'Components/TreeView', component: TreeView, decorators: [(S) => <div style={{ width: '16rem' }}><S /></div>] };
export default meta;
type Story = StoryObj<typeof TreeView>;

export const Files: Story = {
  args: {
    label: 'Files',
    defaultExpanded: ['src', 'components'],
    nodes: [
      {
        id: 'src',
        label: 'src',
        icon: '📁',
        children: [
          { id: 'components', label: 'components', icon: '📁', children: [
            { id: 'button', label: 'Button.tsx', icon: '📄' },
            { id: 'menu', label: 'Menu.tsx', icon: '📄' },
          ] },
          { id: 'index', label: 'index.ts', icon: '📄' },
        ],
      },
      { id: 'pkg', label: 'package.json', icon: '📄' },
      { id: 'readme', label: 'README.md', icon: '📄', disabled: true },
    ],
  },
};
