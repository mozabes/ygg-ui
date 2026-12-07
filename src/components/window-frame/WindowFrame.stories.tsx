import type { Meta, StoryObj } from '@storybook/react-vite';
import { WindowFrame } from './WindowFrame';
import { Stack } from '../stack/Stack';
import { Text } from '../typography/Typography';

const meta: Meta<typeof WindowFrame> = { title: 'Components/WindowFrame', component: WindowFrame };
export default meta;
type Story = StoryObj<typeof WindowFrame>;

export const Default: Story = {
  args: { title: 'falcons.app', children: <Stack padding="large"><Text>A demo goes here.</Text></Stack> },
};
