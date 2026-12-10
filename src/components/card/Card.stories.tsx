import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';
import { Button } from '../button/Button';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    children: 'This is a basic card with just body content.',
  },
};

export const WithHeader: Story = {
  args: {
    header: <strong>Card Header</strong>,
    children: 'This card has a header and body content.',
  },
};

export const WithHeaderAndFooter: Story = {
  args: {
    header: <strong>Card Header</strong>,
    children: 'This card has a header, body, and footer.',
    footer: (
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
        <Button variant="default">Cancel</Button>
        <Button variant="primary">Save</Button>
      </div>
    ),
  },
};

export const WithImage: Story = {
  args: {
    image: (
      <img
        src="https://placehold.co/600x200/1a1a2e/e0e0e8?text=Card+Image"
        alt="Placeholder"
        style={{ width: '100%', display: 'block' }}
      />
    ),
    header: <strong>Image Card</strong>,
    children: 'A card with an image slot at the top.',
  },
};

export const FullExample: Story = {
  args: {
    image: (
      <img
        src="https://placehold.co/600x180/1a1a2e/e0e0e8?text=Feature"
        alt="Feature"
        style={{ width: '100%', display: 'block' }}
      />
    ),
    header: <strong>Full Card</strong>,
    children: (
      <p style={{ margin: 0 }}>
        This card demonstrates all available slots: image, header, body, and footer.
      </p>
    ),
    footer: (
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
        <Button variant="default">Dismiss</Button>
        <Button variant="primary">Learn More</Button>
      </div>
    ),
  },
};

export const AsLink: StoryObj = {
  name: 'Test: Card as a link',
  render: () => <Card href="/films/alien">Alien</Card>,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: 'Alien' })).toHaveAttribute('href', '/films/alien');
  },
};

export const TestFill: Story = {
  name: 'Test: Fill',
  render: () => (
    <Card fill style={{ height: 240 }}>
      <span>Title</span>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <span>Middle</span>
      </div>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const middle = canvas.getByText('Middle').getBoundingClientRect();
    const title = canvas.getByText('Title').getBoundingClientRect();
    const card = canvas.getByText('Title').closest('div')!.parentElement!.getBoundingClientRect();
    // Centred in what the title leaves, not stacked under it.
    await expect(Math.abs((middle.top + middle.bottom) / 2 - (title.bottom + card.bottom) / 2)).toBeLessThan(16);
  },
};

/** `gap` spaces the body's children as a column; `padded={false}` leaves only the frame. */
export const TestGapUnpadded: Story = {
  render: () => (
    <Card gap="large" padded={false} variant="ghost">
      <p style={{ margin: 0 }}>First</p>
      <p style={{ margin: 0 }}>Second</p>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const first = within(canvasElement).getByText('First');
    const second = within(canvasElement).getByText('Second');
    const body = first.parentElement!;
    await expect(getComputedStyle(body).paddingTop).toBe('0px');
    // A real gap between the two, not stacked flush.
    await expect(second.getBoundingClientRect().top - first.getBoundingClientRect().bottom).toBeGreaterThan(8);
  },
};
