import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { DescriptionList } from './DescriptionList';

const items = [
  { term: 'Name', description: 'Yggdrasil' },
  { term: 'Kind', description: 'World tree' },
  { term: 'Branches', description: '9 realms' },
  { term: 'Planted', description: 'Before time' },
];

const meta: Meta<typeof DescriptionList> = { title: 'Components/DescriptionList', component: DescriptionList, args: { items } };
export default meta;
type Story = StoryObj<typeof DescriptionList>;

export const Horizontal: Story = {};
export const Vertical: Story = { args: { layout: 'vertical' } };
export const Grid: Story = { args: { layout: 'grid' } };

export const TestPairs: Story = {
  name: 'Test: Pairs',
  play: async ({ canvas }) => {
    const terms = canvas.getAllByRole('term').map((el) => el.textContent);
    const values = canvas.getAllByRole('definition').map((el) => el.textContent);
    expect(terms).toEqual(['Name', 'Kind', 'Branches', 'Planted']);
    expect(values[0]).toBe('Yggdrasil');
  },
};
