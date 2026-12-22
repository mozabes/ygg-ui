import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { ShowMore } from './ShowMore';

const meta: Meta<typeof ShowMore> = { title: 'Components/ShowMore', component: ShowMore };
export default meta;
type Story = StoryObj;

const lines = (n: number) => Array.from({ length: n }, (_, i) => <p key={i}>Paragraph {i + 1} of the notes.</p>);

export const Default: Story = {
  render: () => <ShowMore height="8rem">{lines(12)}</ShowMore>,
  play: async ({ canvas }) => {
    const button = await canvas.findByRole('button', { name: 'Show more' });
    const box = document.getElementById(button.getAttribute('aria-controls')!)!;
    expect(box.offsetHeight).toBe(128);
    await userEvent.click(button);
    expect(box.offsetHeight).toBeGreaterThan(300);
    expect(button).toHaveAccessibleName('Show less');
    await userEvent.click(button);
    expect(box.offsetHeight).toBe(128);
  },
};

export const TestShort: Story = {
  name: 'Test: Short content has no button',
  render: () => <ShowMore height="8rem">{lines(1)}</ShowMore>,
  play: async ({ canvas }) => {
    await new Promise((r) => setTimeout(r, 50));
    expect(canvas.queryByRole('button')).toBeNull();
  },
};

export const TestFocusOpens: Story = {
  name: 'Test: Tabbing into the hidden part opens it',
  render: () => <ShowMore height="8rem">{lines(12)}<a href="#end">A link at the end</a></ShowMore>,
  play: async ({ canvas }) => {
    const button = await canvas.findByRole('button', { name: 'Show more' });
    canvas.getByRole('link').focus();
    await waitFor(() => expect(button).toHaveAccessibleName('Show less'));
  },
};
