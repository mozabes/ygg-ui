import React from 'react';
import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmptyState } from './EmptyState';
import { Button } from '../button/Button';

const meta: Meta<typeof EmptyState> = {
  title: 'Components/EmptyState',
  component: EmptyState,
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: {
    title: 'No results found',
    description: 'Try adjusting your search or filters',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByText('No results found')).toBeVisible();
    expect(canvas.getByText('Try adjusting your search or filters')).toBeVisible();
  },
};

const InboxIcon = (
  <svg
    width="3rem"
    height="3rem"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <polyline points="16 2 12 7 8 2" />
  </svg>
);

export const WithIcon: Story = {
  args: {
    icon: InboxIcon,
    title: 'Your inbox is empty',
    description: 'New messages will appear here',
  },
};

export const WithActions: Story = {
  render: () => (
    <EmptyState
      title="No items yet"
      description="Get started by creating your first item or clearing your filters to see existing items."
    >
      <Button variant="primary">Create item</Button>
      <Button variant="neutral">Clear filters</Button>
    </EmptyState>
  ),
};

export const Full: Story = {
  render: () => (
    <EmptyState
      icon={InboxIcon}
      title="No results found"
      description="Try adjusting your search or filters to find what you're looking for."
    >
      <Button variant="primary">Create item</Button>
      <Button variant="neutral">Clear filters</Button>
    </EmptyState>
  ),
};
