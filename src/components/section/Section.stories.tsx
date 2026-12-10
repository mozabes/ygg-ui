import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Section } from './Section';
import { Text } from '../typography/Typography';

const meta: Meta<typeof Section> = { title: 'Components/Section', component: Section };
export default meta;
type Story = StoryObj<typeof Section>;

export const Large: Story = { args: { title: 'What you can count on', lede: 'A sentence under the title.', children: <Text>Content.</Text> } };
export const Ruled: Story = { args: { title: 'Actions', size: 'medium', hue: 'coral', children: <Text>Content.</Text> } };
/** `divider`: a rule across the top, like a section of a newspaper. */
export const Divided: Story = { args: { title: 'Box score', size: 'medium', divider: true, children: <Text>Content.</Text> } };

/** A newspaper section: a thick rule in the text colour across the top. */
export const HeavyDivider: Story = {
  args: { title: 'Standings', size: 'medium', divider: 'heavy', children: <Text>Content.</Text> },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('section')!).borderTopWidth).toBe('6px');
  },
};

/** No title: a ruled band, such as two lists side by side. */
export const Untitled: Story = {
  args: { divider: true, 'aria-label': 'Around the league', children: <Text>Content.</Text> },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('h2')).toBeNull();
  },
};
