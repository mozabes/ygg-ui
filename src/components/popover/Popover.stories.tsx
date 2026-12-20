import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Popover } from './Popover';
import { Button } from '../button/Button';

const meta: Meta<typeof Popover> = {
  title: 'Components/Popover',
  component: Popover,
  argTypes: {
    placement: {
      control: 'select',
      options: ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end'],
    },
    disabled: { control: 'boolean' },
    distance: { control: 'number' },
  },
};

export default meta;
type Story = StoryObj<typeof Popover>;

export const Default: Story = {
  args: {
    trigger: <Button>Click me</Button>,
    children: <div>Popover content goes here.</div>,
  },
};

export const TestPlacements: Story = {
  name: 'Test: Placements',
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', padding: '6rem 2rem' }}>
      <Popover trigger={<Button>Top Start</Button>} placement="top-start">
        <div>Top start popover</div>
      </Popover>
      <Popover trigger={<Button>Top</Button>} placement="top">
        <div>Top popover</div>
      </Popover>
      <Popover trigger={<Button>Bottom</Button>} placement="bottom">
        <div>Bottom popover</div>
      </Popover>
      <Popover trigger={<Button>Bottom End</Button>} placement="bottom-end">
        <div>Bottom end popover</div>
      </Popover>
    </div>
  ),
};

export const Placements: Story = { ...TestPlacements, name: undefined, play: undefined };

export const RichContent: Story = {
  args: {
    trigger: <Button>User info</Button>,
    children: (
      <div style={{ minWidth: 200 }}>
        <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>John Doe</div>
        <div style={{ opacity: 0.7, marginBottom: '0.25rem' }}>john@example.com</div>
        <div style={{ opacity: 0.7 }}>Admin</div>
      </div>
    ),
  },
};

export const Disabled: Story = {
  args: {
    trigger: <Button>Disabled</Button>,
    disabled: true,
    children: <div>You should not see this.</div>,
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Disabled' });
    expect(trigger).toHaveAttribute('aria-disabled', 'true');
    expect(trigger).not.toHaveAttribute('aria-expanded');
  },
};

/** Without CSS anchor positioning the panel is placed by script and must follow a scroll. */
export const TestFallbackFollowsScroll: Story = {
  name: 'Test: Fallback follows scroll',
  beforeEach: () => {
    const real = CSS.supports;
    const supports = real.bind(CSS) as (property: string, value?: string) => boolean;
    CSS.supports = ((property: string, value?: string) =>
      property === 'anchor-name' ? false : value === undefined ? supports(property) : supports(property, value)) as typeof CSS.supports;
    // Chromium would still honour the anchor CSS; switch it off as an older browser would.
    const style = document.createElement('style');
    style.textContent = '[popover] { position-anchor: none !important; position-area: none !important; position-try-fallbacks: none !important; margin: 0 !important; }';
    document.head.append(style);
    return () => {
      CSS.supports = real;
      style.remove();
    };
  },
  render: () => (
    <div data-testid="scroller" style={{ height: 200, width: 320, overflow: 'auto', border: '1px dashed' }}>
      <div style={{ height: 600, paddingTop: 40 }}>
        <Popover trigger={<Button>Open</Button>}>Panel</Popover>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Open' });
    await userEvent.click(trigger);
    const panel = await waitFor(() => {
      const el = canvasElement.ownerDocument.querySelector<HTMLElement>(':popover-open');
      if (!el) throw new Error('not open');
      return el;
    });
    const gap = () => panel.getBoundingClientRect().top - trigger.getBoundingClientRect().bottom;
    await waitFor(() => expect(Math.abs(gap() - 4)).toBeLessThan(1.5));
    canvas.getByTestId('scroller').scrollTop = 30;
    await waitFor(() => expect(Math.abs(gap() - 4)).toBeLessThan(1.5));
  },
};

export const TestRef: StoryObj = {
  name: 'Test: ref reaches the element that takes the props',
  render: () => <Popover trigger={<Button>Open</Button>} ref={(el) => { el?.setAttribute('data-ref', 'yes'); }} data-testid="panel">Hello</Popover>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('panel')).toHaveAttribute('data-ref', 'yes');
  },
};

export const TestTallContent: Story = {
  name: 'Test: Tall content scrolls',
  render: () => (
    <Popover trigger={<Button>Open</Button>}>
      <div style={{ height: 3000 }}>Tall</div>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    const panel = canvasElement.querySelector('[data-slot="popover"]')!;
    await waitFor(() => expect(panel).toBeVisible());
    expect(panel.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight);
    expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
  },
};
