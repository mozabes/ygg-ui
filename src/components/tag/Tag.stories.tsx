import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tag } from './Tag';

const meta: Meta<typeof Tag> = {
  title: 'Components/Tag',
  component: Tag,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'danger', 'neutral'],
    },
    pill: { control: 'boolean' },
    removable: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Tag>;

export const Default: Story = {
  args: {
    children: 'Tag',
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      <Tag variant="primary">Primary</Tag>
      <Tag variant="success">Success</Tag>
      <Tag variant="warning">Warning</Tag>
      <Tag variant="danger">Danger</Tag>
      <Tag variant="neutral">Neutral</Tag>
    </div>
  ),
};

export const Pill: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      <Tag variant="primary" pill>React</Tag>
      <Tag variant="success" pill>Vue</Tag>
      <Tag variant="warning" pill>Svelte</Tag>
    </div>
  ),
};

export const Removable: Story = {
  render: () => {
    const [tags, setTags] = useState(['React', 'TypeScript', 'StyleX']);
    return (
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        {tags.map((tag) => (
          <Tag
            key={tag}
            variant="primary"
            removable
            onRemove={() => setTags((t) => t.filter((x) => x !== tag))}
          >
            {tag}
          </Tag>
        ))}
        {tags.length === 0 && (
          <span style={{ color: 'var(--ygg-color-neutral-400)' }}>All removed</span>
        )}
      </div>
    );
  },
};
