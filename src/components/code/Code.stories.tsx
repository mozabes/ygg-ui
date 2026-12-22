import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within, waitFor } from 'storybook/test';
import { Code } from './Code';

const meta: Meta<typeof Code> = {
  title: 'Components/Code',
  component: Code,
  argTypes: {
    block: { control: 'boolean' },
    copyable: { control: 'boolean' },
    language: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<typeof Code>;

export const Inline: Story = {
  render: () => (
    <p style={{ fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-body-color)' }}>
      Use the <Code>useState</Code> hook to manage local component state, or{' '}
      <Code>useReducer</Code> for more complex state logic.
    </p>
  ),
};

const jsExample = `import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}`;

const tsExample = `interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'viewer';
}

async function fetchUser(id: string): Promise<User> {
  const res = await fetch(\`/api/users/\${id}\`);
  if (!res.ok) throw new Error('User not found');
  return res.json();
}`;

const cssExample = `@layer components {
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    font-weight: 600;
    transition: background-color 150ms ease;
  }
}`;

const shellExample = `npm install ygg-ui

# Then import the CSS in your app entry
import 'ygg-ui/dist/dark.css';`;

export const Block: Story = {
  args: {
    block: true,
    children: jsExample,
  },
};

export const WithLanguage: Story = {
  args: {
    block: true,
    language: 'typescript',
    children: tsExample,
  },
};

export const Copyable: Story = {
  args: {
    block: true,
    copyable: true,
    children: shellExample,
  },
};

export const Full: Story = {
  args: {
    block: true,
    language: 'css',
    copyable: true,
    children: cssExample,
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '36rem' }}>
      <Code block language="typescript" copyable>
        {tsExample}
      </Code>
      <Code block language="javascript">
        {jsExample}
      </Code>
      <Code block copyable>
        {shellExample}
      </Code>
    </div>
  ),
};

const jsonExample = `{
  "name": "loader",
  "frameRate": 60,
  "loop": true,
  "layers": [{ "color": "#e8452c", "opacity": null }]
}`;

const shExample = `# build and check
npm install ygg-animation && npx ygga check anim.ygga --verbose
for f in samples/*.json; do echo "$f"; done`;

/** json, ts / js and sh get syntax colours; the text stays exactly as written (copy still works). */
export const Highlighted: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '36rem' }}>
      <Code block language="json" copyable data-testid="json">{jsonExample}</Code>
      <Code block language="ts" lineNumbers data-testid="ts">{tsExample}</Code>
      <Code block language="sh" data-testid="sh">{shExample}</Code>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByTestId('json').querySelector('pre')?.textContent).toBe(jsonExample);
    expect(canvas.getByTestId('sh').querySelector('pre')?.textContent).toBe(shExample);
    // Line numbers keep one trailing newline per line.
    expect(canvas.getByTestId('ts').querySelector('pre')?.textContent?.replace(/\n$/, '')).toBe(tsExample);
    const colored = (id: string, text: string) => Array.from(canvas.getByTestId(id).querySelectorAll('pre span')).find((el) => el.textContent === text);
    expect(colored('json', '"name"')?.className).toMatch(/property/);
    expect(colored('json', '"loader"')?.className).toMatch(/string/);
    expect(colored('json', '60')?.className).toMatch(/number/);
    expect(colored('json', 'true')?.className).toMatch(/keyword/);
    expect(colored('sh', 'npm')?.className).toMatch(/function/);
    expect(colored('sh', '--verbose')?.className).toMatch(/property/);
    expect(colored('sh', '# build and check')?.className).toMatch(/comment/);
  },
};

/** The code surface tokens: a dark block in a light theme, set on the block itself. */
export const DarkSurface: Story = {
  render: () => (
    <Code
      block
      language="ts"
      copyable
      data-testid="dark"
      style={{
        '--ygg-code-background': '#16181d',
        '--ygg-code-color': '#e6e8ee',
        '--ygg-code-border': '#2a2e38',
        '--ygg-code-header-background': '#1d2027',
        '--ygg-code-muted': '#8a90a0',
        '--ygg-code-keyword': '#ff7a90',
        '--ygg-code-string': '#9ece6a',
        '--ygg-code-number': '#ffb86c',
        '--ygg-code-comment': '#8a90a0',
        '--ygg-code-function': '#7aa2f7',
        '--ygg-code-type': '#e5c07b',
        '--ygg-code-property': '#7dcfff',
        '--ygg-code-variable': '#e6e8ee',
        '--ygg-code-punctuation': '#a0a6b8',
      } as React.CSSProperties}
    >
      {tsExample}
    </Code>
  ),
  play: async ({ canvasElement }) => {
    const block = within(canvasElement).getByTestId('dark');
    expect(getComputedStyle(block).backgroundColor).toBe('rgb(22, 24, 29)');
  },
};

export const NotHighlightedWhenPlain: Story = {
  render: () => <Code block language="ts" plain data-testid="p">{'const a = 1;'}</Code>,
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getByTestId('p').querySelectorAll('pre span').length).toBe(0);
  },
};

export const TestTabStop: Story = {
  name: 'Test: Only a block that scrolls takes a tab stop',
  render: () => (
    <div style={{ width: '12rem' }}>
      <Code block data-testid="long">{'const total = players.reduce((sum, player) => sum + player.goals, 0);'}</Code>
      <Code block data-testid="short">{'a = 1'}</Code>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const pre = (id: string) => within(canvasElement).getByTestId(id).querySelector('pre')!;
    await waitFor(() => expect(pre('long').tabIndex).toBe(0));
    expect(pre('short').tabIndex).toBe(-1);
  },
};
