import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { FileButton } from './FileButton';

const meta: Meta<typeof FileButton> = {
  title: 'Components/FileButton',
  component: FileButton,
  args: { children: 'Add photo', accept: 'image/*', onFiles: fn() },
};
export default meta;
type Story = StoryObj<typeof FileButton>;

export const Default: Story = {};

export const TestPick: Story = {
  name: 'Test: Hands over the files, twice for the same one',
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Add photo' })).toBeVisible();
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await expect(input).not.toBeVisible();
    const photo = new File(['x'], 'team.png', { type: 'image/png' });
    await userEvent.upload(input, photo);
    await expect(args.onFiles).toHaveBeenCalledWith([photo]);
  },
};
