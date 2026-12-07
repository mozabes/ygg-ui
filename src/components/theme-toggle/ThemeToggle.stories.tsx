import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ThemeToggle } from './ThemeToggle';

const meta: Meta<typeof ThemeToggle> = {
  title: 'Components/ThemeToggle',
  component: ThemeToggle,
};
export default meta;
type Story = StoryObj<typeof ThemeToggle>;

export const Default: Story = {
  render: () => <ThemeToggle />,
};

export const WithOmarchyThemes: Story = {
  render: () => <ThemeToggle themes={['dark', 'light', 'omarchy-tokyo-night', 'omarchy-current']} />,
};

/** With `auto`, the last choice removes the theme class so the page follows the system. */
export const WithAuto: Story = {
  render: () => <ThemeToggle auto defaultTheme="dark" target="html" />,
  play: async ({ canvasElement }) => {
    window.localStorage.removeItem('ygg-theme');
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');
    const root = document.documentElement;
    await userEvent.click(button); // dark -> light
    expect(root.classList.contains('ygg-theme-light')).toBe(true);
    await userEvent.click(button); // light -> auto
    expect(Array.from(root.classList).some((c) => c.startsWith('ygg-theme-'))).toBe(false);
    expect(button).toHaveAttribute('aria-label', 'Switch theme (current: auto)');
    await userEvent.click(button); // auto -> dark
    expect(root.classList.contains('ygg-theme-dark')).toBe(true);
    root.classList.remove('ygg-theme-dark');
  },
};
