import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Tooltip } from './Tooltip';
import { Button } from '../button/Button';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  argTypes: {
    placement: {
      control: 'select',
      options: ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end'],
    },
    disabled: { control: 'boolean' },
    distance: { control: 'number' },
  },
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
  args: {
    content: 'This is a tooltip',
    children: <Button>Hover me</Button>,
  },
};

export const TestPlacements: Story = {
  name: 'Test: Placements',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', padding: '4rem 2rem' }}>
      <Tooltip content="Top start" placement="top-start"><Button>Top Start</Button></Tooltip>
      <Tooltip content="Top" placement="top"><Button>Top</Button></Tooltip>
      <Tooltip content="Top end" placement="top-end"><Button>Top End</Button></Tooltip>
      <Tooltip content="Bottom start" placement="bottom-start"><Button>Bottom Start</Button></Tooltip>
      <Tooltip content="Bottom" placement="bottom"><Button>Bottom</Button></Tooltip>
      <Tooltip content="Bottom end" placement="bottom-end"><Button>Bottom End</Button></Tooltip>
    </div>
  ),
};

export const Placements: Story = { ...TestPlacements, name: undefined, play: undefined };

export const WithHTML: Story = {
  args: {
    content: (
      <span>
        <strong>Bold</strong> and <em>italic</em> text
      </span>
    ),
    children: <Button>Rich tooltip</Button>,
  },
};

export const Disabled: Story = {
  args: {
    content: 'You should not see this',
    disabled: true,
    children: <Button>Disabled tooltip</Button>,
  },
};

export const TestRef: StoryObj = {
  name: 'Test: ref reaches the element that takes the props',
  render: () => <Tooltip content="Saves the draft" ref={(el) => { el?.setAttribute('data-ref', 'yes'); }} data-testid="panel"><Button>Save</Button></Tooltip>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('panel')).toHaveAttribute('data-ref', 'yes');
    await expect(canvas.getByRole('button', { name: 'Save' })).toHaveAccessibleDescription('Saves the draft');
  },
};
