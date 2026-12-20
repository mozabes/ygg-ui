import React, { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pagination } from './Pagination';

const meta: Meta<typeof Pagination> = {
  title: 'Components/Pagination',
  component: Pagination,
  argTypes: {
    page: { control: 'number' },
    total: { control: 'number' },
    pageSize: { control: 'number' },
  },
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const Default: Story = {
  render: () => {
    const [page, setPage] = useState(1);
    return (
      <Pagination
        page={page}
        total={100}
        pageSize={10}
        onChange={setPage}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Page 1 is active, previous is disabled
    expect(canvas.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(canvas.getByRole('button', { name: 'Previous page' })).toBeDisabled();

    // Navigate to page 2
    await userEvent.click(canvas.getByRole('button', { name: 'Page 2' }));
    expect(canvas.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    expect(canvas.getByRole('button', { name: 'Previous page' })).not.toBeDisabled();
  },
};

export const LargeDataset: Story = {
  render: () => {
    const [page, setPage] = useState(1);
    return (
      <Pagination
        page={page}
        total={500}
        pageSize={20}
        onChange={setPage}
      />
    );
  },
};

export const SmallDataset: Story = {
  render: () => {
    const [page, setPage] = useState(1);
    return (
      <Pagination
        page={page}
        total={30}
        pageSize={10}
        onChange={setPage}
      />
    );
  },
};

export const TestNarrow: Story = {
  name: 'Test: Fits a narrow box',
  render: () => (
    <div data-testid="box" style={{ width: 288 }}>
      <Pagination total={500} defaultPage={25} />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box');
    expect(box.scrollWidth).toBe(box.clientWidth);
  },
};
