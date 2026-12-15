import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { WindowFrame } from './WindowFrame';
import { Stack } from '../stack/Stack';
import { Text } from '../typography/Typography';

const meta: Meta<typeof WindowFrame> = { title: 'Components/WindowFrame', component: WindowFrame };
export default meta;
type Story = StoryObj<typeof WindowFrame>;

export const Default: Story = {
  args: { title: 'falcons.app', children: <Stack padding="large"><Text>A demo goes here.</Text></Stack> },
};

export const TestThemesItsContent: Story = {
  name: 'Test: Themes its content',
  render: () => (
    <WindowFrame className="ygg-theme-light" title="light" data-testid="frame">
      <Text>Inside</Text>
    </WindowFrame>
  ),
  play: async ({ canvas }) => {
    const [r] = getComputedStyle(canvas.getByTestId('frame')).backgroundColor.match(/[\d.]+/g)!.map(Number);
    expect(r).toBeGreaterThan(200);
  },
};
