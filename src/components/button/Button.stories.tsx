import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, fn } from 'storybook/test';
import { Button } from './Button';
import { PlayIcon } from '../icon/Icon';
import { CurrentPath, FakeRouter } from '../../stories/fakeRouter';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'primary', 'success', 'neutral', 'warning', 'danger', 'text'],
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    pill: { control: 'boolean' },
    circle: { control: 'boolean' },
    square: { control: 'boolean' },
    caret: { control: 'boolean' },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

// ─── Visual stories ────────────────────────────────────────────────────────────

export const Default: Story = {
  args: {
    children: 'Button',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Button' });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('type', 'button');
    expect(button).not.toBeDisabled();
  },
};

export const Primary: Story = {
  args: {
    variant: 'primary',
    children: 'Primary',
  },
};

export const Success: Story = {
  args: {
    variant: 'success',
    children: 'Success',
  },
};

export const Warning: Story = {
  args: {
    variant: 'warning',
    children: 'Warning',
  },
};

export const Danger: Story = {
  args: {
    variant: 'danger',
    children: 'Danger',
  },
};

export const Text: Story = {
  args: {
    variant: 'text',
    children: 'Text',
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <Button size="small" variant="primary">Small</Button>
      <Button size="medium" variant="primary">Medium</Button>
      <Button size="large" variant="primary">Large</Button>
    </div>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <Button variant="default">Default</Button>
      <Button variant="primary">Primary</Button>
      <Button variant="success">Success</Button>
      <Button variant="neutral">Neutral</Button>
      <Button variant="warning">Warning</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="text">Text</Button>
    </div>
  ),
};

export const Pill: Story = {
  args: {
    variant: 'primary',
    pill: true,
    children: 'Pill',
  },
};

export const Circle: Story = {
  args: {
    variant: 'primary',
    circle: true,
    children: '+',
  },
};

/** An icon is in the very middle. */
export const CircleIcon: Story = {
  args: { variant: 'primary', circle: true, size: 'small', 'aria-label': 'Play', children: <PlayIcon /> },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button'), middle = (it: Element) => { const { top, height } = it.getBoundingClientRect(); return top + height / 2; };
    await expect(Math.abs(middle(button) - middle(button.querySelector('svg')!))).toBeLessThan(0.1);
  },
};

/** As wide as it is tall, with the icon in the very middle. */
export const SquareIcon: Story = {
  args: { square: true, 'aria-label': 'Play', children: <PlayIcon /> },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    const box = button.getBoundingClientRect(), icon = button.querySelector('svg')!.getBoundingClientRect();
    await expect(Math.abs(box.width - box.height)).toBeLessThan(0.1);
    await expect(Math.abs(box.top + box.height / 2 - (icon.top + icon.height / 2))).toBeLessThan(0.1);
    await expect(Math.abs(box.left + box.width / 2 - (icon.left + icon.width / 2))).toBeLessThan(0.1);
  },
};

export const WithCaret: Story = {
  args: {
    children: 'Dropdown',
    caret: true,
  },
};

export const Disabled: Story = {
  args: {
    variant: 'primary',
    disabled: true,
    children: 'Disabled',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Disabled' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
  },
};

export const Loading: Story = {
  args: {
    variant: 'primary',
    loading: true,
    children: 'Loading',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Loading sets disabled=true on the native button
    const button = canvas.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
  },
};

export const AsLink: Story = {
  args: {
    variant: 'primary',
    href: 'https://example.com',
    target: '_blank',
    children: 'Link Button',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // It goes somewhere, so assistive tech hears a link, however it looks.
    const link = canvas.getByRole('link', { name: 'Link Button' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).not.toHaveAttribute('disabled');
  },
};

/** An internal `href` goes through the app's router (no page load); an absolute URL stays a plain anchor. */
export const RoutedLinks: Story = {
  render: () => (
    <FakeRouter>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Button href="/learn" variant="primary">Learn</Button>
        <Button href="https://example.com">External</Button>
        <CurrentPath />
      </div>
    </FakeRouter>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('link', { name: 'Learn' }));
    expect(canvas.getByText('path: /learn')).toBeInTheDocument();
    // The external one is not routed: clicking it would leave the page, so only check it is a plain anchor.
    expect(canvas.getByRole('link', { name: 'External' })).toHaveAttribute('href', 'https://example.com');
  },
};

// ─── Interaction tests ──────────────────────────────────────────────────────────

export const ClickHandler: Story = {
  name: 'Test: Click fires onClick',
  tags: ['!dev'],
  args: {
    variant: 'primary',
    children: 'Click Me',
    onClick: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Click Me' });
    await userEvent.click(button);
    expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const DisabledPreventsClick: Story = {
  name: 'Test: Disabled blocks onClick',
  tags: ['!dev'],
  args: {
    variant: 'primary',
    disabled: true,
    children: 'Disabled',
    onClick: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Disabled' });
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const LoadingPreventsClick: Story = {
  name: 'Test: Loading blocks onClick',
  tags: ['!dev'],
  args: {
    variant: 'primary',
    loading: true,
    children: 'Save',
    onClick: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const KeyboardInteraction: Story = {
  name: 'Test: Enter key fires onClick',
  tags: ['!dev'],
  args: {
    children: 'Press Enter',
    onClick: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Press Enter' });
    button.focus();
    await userEvent.keyboard('{Enter}');
    expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const SpaceKeyInteraction: Story = {
  name: 'Test: Space key fires onClick',
  tags: ['!dev'],
  args: {
    children: 'Press Space',
    onClick: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Press Space' });
    button.focus();
    await userEvent.keyboard(' ');
    expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const FocusAndBlurEvents: Story = {
  name: 'Test: Focus and blur events fire',
  tags: ['!dev'],
  args: {
    children: 'Focus Me',
    onFocus: fn(),
    onBlur: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Focus Me' });
    button.focus();
    expect(args.onFocus).toHaveBeenCalledOnce();
    button.blur();
    expect(args.onBlur).toHaveBeenCalledOnce();
  },
};

export const SubmitType: Story = {
  name: 'Test: Type attribute is respected',
  tags: ['!dev'],
  args: {
    type: 'submit',
    children: 'Submit',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Submit' });
    expect(button).toHaveAttribute('type', 'submit');
  },
};

export const DisabledLinkPreventsClick: Story = {
  name: 'Test: Disabled link blocks onClick',
  tags: ['!dev'],
  args: {
    href: 'https://example.com',
    disabled: true,
    children: 'Disabled Link',
    onClick: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'Disabled Link' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(link);
    expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Download: StoryObj = {
  name: 'Test: Download link',
  render: () => <Button href="/files/report.pdf" download="report.pdf">Download</Button>,
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Download' });
    await expect(link).toHaveAttribute('download', 'report.pdf');
    await expect(link).toHaveAttribute('href', '/files/report.pdf');
  },
};

export const LinkRef: StoryObj = {
  name: 'Test: ref and data-* reach the link',
  render: () => <Button href="https://example.com" ref={(el) => { el?.setAttribute('data-ref', el.tagName); }} data-testid="link">Docs</Button>,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('link')).toHaveAttribute('data-ref', 'A');
  },
};
