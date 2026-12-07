import type { Meta, StoryObj } from '@storybook/react-vite';
import { List } from './List';

const meta: Meta<typeof List> = { title: 'Components/List', component: List };
export default meta;
type Story = StoryObj<typeof List>;

export const Bulleted: Story = { args: { items: ['Boots', 'Shin guards', 'Water'] } };
export const Numbered: Story = { args: { ordered: true, items: ['Warm up', 'Drills', 'Match'] } };
