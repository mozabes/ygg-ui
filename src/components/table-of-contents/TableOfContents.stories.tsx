import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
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

const SECTIONS = [{ id: 'toc-a', label: 'A' }, { id: 'toc-b', label: 'B' }, { id: 'toc-c', label: 'C' }];

export const TestFollowsScroll: Story = {
  name: 'Test: Follows the scroll',
  args: { items: SECTIONS },
  render: (args) => (
    <>
      <div style={{ position: 'fixed', top: 0, right: 0 }}>
        <TableOfContents {...args} />
      </div>
      {SECTIONS.map((s) => (
        <div key={s.id} style={{ height: '150vh' }}>
          <h2 id={s.id}>{s.label}</h2>
        </div>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    const current = () => canvas.getAllByRole('link').find((a) => a.hasAttribute('aria-current'))?.textContent;
    const go = (screens: number) => window.scrollTo(0, window.innerHeight * screens);
    // Many times over: on a busy machine the highlight could stick after a quick jump there and back.
    for (let i = 0; i < 40; i++) {
      await waitFor(() => expect(current()).toBe('A'));
      go(1.6);
      await waitFor(() => expect(current()).toBe('B'));
      // Back up into A's text, with A's own heading still off screen.
      go(1);
      await waitFor(() => expect(current()).toBe('A'));
      go(0);
    }
  },
};
