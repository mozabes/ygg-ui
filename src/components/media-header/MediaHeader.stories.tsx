import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { MediaHeader } from './MediaHeader';
import { Avatar } from '../avatar/Avatar';
import { Button } from '../button/Button';
import { Image } from '../image/Image';
import { Stack } from '../stack/Stack';
import { Heading, Text } from '../typography/Typography';
import { gradientSrc } from '../../stories/assets';

const meta: Meta<typeof MediaHeader> = { title: 'Components/MediaHeader', component: MediaHeader };
export default meta;
type Story = StoryObj<typeof MediaHeader>;

const words = (
  <>
    <Heading level={1}>Tides</Heading>
    <Text tone="muted">Ana Kim, 2019, 12 songs</Text>
    <Stack direction="row" gap="small"><Button variant="primary">Play</Button><Button>Shuffle</Button></Stack>
  </>
);

export const Album: Story = { render: () => <MediaHeader image={<Image src={gradientSrc(200)} alt="" ratio={1} width="100%" rounded />} imageWidth="13rem">{words}</MediaHeader> };
export const Person: Story = { render: () => <MediaHeader align="center" image={<Avatar size="2xLarge" label="Ana Kim" />}><Heading level={1}>Ana Kim</Heading><Text tone="muted">Goalkeeper</Text></MediaHeader> };

export const TestWraps: Story = {
  name: 'Test: The words drop under the picture',
  render: () => (
    <Stack gap="large">
      {['40rem', '20rem'].map((w) => <div key={w} style={{ width: w }}><MediaHeader data-testid={w} image={<Image src={gradientSrc(200)} alt="" ratio={1} width="100%" />} imageWidth="12rem">{words}</MediaHeader></div>)}
    </Stack>
  ),
  play: async ({ canvas }) => {
    const [wide, narrow] = ['40rem', '20rem'].map((w) => [...canvas.getByTestId(w).children].map((c) => c.getBoundingClientRect()));
    await expect(wide[1].left).toBeGreaterThan(wide[0].right);
    await expect(Math.abs(wide[1].bottom - wide[0].bottom)).toBeLessThan(2);
    await expect(narrow[1].top).toBeGreaterThan(narrow[0].bottom);
  },
};
