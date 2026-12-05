import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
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
    <p style={{ fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-color-neutral-200, hsl(240 5% 84%))' }}>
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
