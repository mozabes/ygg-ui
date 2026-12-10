import type { Meta, StoryObj } from '@storybook/react-vite';
import { Section } from './Section';
import { Text } from '../typography/Typography';

const meta: Meta<typeof Section> = { title: 'Components/Section', component: Section };
export default meta;
type Story = StoryObj<typeof Section>;

export const Large: Story = { args: { title: 'What you can count on', lede: 'A sentence under the title.', children: <Text>Content.</Text> } };
export const Ruled: Story = { args: { title: 'Actions', size: 'medium', hue: 'coral', children: <Text>Content.</Text> } };
/** `divider`: a rule across the top, like a section of a newspaper. */
export const Divided: Story = { args: { title: 'Box score', size: 'medium', divider: true, children: <Text>Content.</Text> } };
