import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { CopyButton } from './CopyButton';

const meta: Meta<typeof CopyButton> = {
  title: 'Components/CopyButton',
  component: CopyButton,
  argTypes: { size: { control: 'select', options: ['small', 'medium', 'large'] } },
};
export default meta;
type Story = StoryObj<typeof CopyButton>;

export const Default: Story = { args: { value: 'npm install ygg-ui' } };
export const CustomLabels: Story = {
  args: { value: 'ygg', label: 'Copy token', copiedLabel: 'Copied it!' },
};

const clipboard = (writeText: () => Promise<void>) => () => {
  const real = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  return () => {
    if (real) Object.defineProperty(navigator, 'clipboard', real);
    else Reflect.deleteProperty(navigator, 'clipboard');
  };
};

const written = fn(async () => {});
export const TestCopies: Story = {
  name: 'Test: Copies',
  args: { value: 'npm install ygg-ui', onCopy: fn() },
  beforeEach: clipboard(written),
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Copy' }));
    await canvas.findByRole('button', { name: 'Copied' });
    expect(written).toHaveBeenCalledWith('npm install ygg-ui');
    expect(args.onCopy).toHaveBeenCalledOnce();
    await canvas.findByRole('button', { name: 'Copy' }, { timeout: 3000 });
  },
};

/** The browser can refuse. Saying "Copied" then would be a lie. */
export const TestRefused: Story = {
  name: 'Test: Refused',
  args: { value: 'secret', onCopy: fn() },
  beforeEach: clipboard(() => Promise.reject(new DOMException('denied', 'NotAllowedError'))),
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Copy' }));
    await canvas.findByRole('button', { name: "Couldn't copy" });
    expect(args.onCopy).not.toHaveBeenCalled();
  },
};
