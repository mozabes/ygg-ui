import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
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

export const TestKeyboard: Story = {
  name: 'Test: Keyboard',
  args: { ...Files.args, defaultExpanded: ['src'], onSelect: fn(), onExpandedChange: fn() },
  play: async ({ canvas, args }) => {
    const item = (name: string) => canvas.getByRole('treeitem', { name });
    await userEvent.tab();
    expect(item('src')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(item('components')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(item('Button.tsx')).toHaveAttribute('aria-selected', 'true');
    expect(args.onSelect).toHaveBeenCalledWith('button', expect.objectContaining({ id: 'button' }));
    await userEvent.keyboard('{ArrowLeft}');
    expect(item('components')).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(item('README.md')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(args.onSelect).toHaveBeenCalledOnce();
  },
};

/** With the selected file inside a closed folder, Tab still has to reach the tree. */
export const TestSelectedHidden: Story = {
  name: 'Test: Selection in a closed branch',
  args: { ...Files.args, defaultExpanded: [], defaultSelected: 'button' },
  play: async ({ canvas }) => {
    await userEvent.tab();
    expect(canvas.getByRole('treeitem', { name: 'src' })).toHaveFocus();
  },
};
