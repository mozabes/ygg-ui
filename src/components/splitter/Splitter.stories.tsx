import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Button } from '../button/Button';
import { Splitter } from './Splitter';

const pane = (label: string) => (
  <div style={{ padding: '1rem', fontFamily: 'var(--ygg-font-sans)', color: 'var(--ygg-text-muted)' }}>{label}</div>
);

const meta: Meta<typeof Splitter> = {
  title: 'Components/Splitter',
  component: Splitter,
  decorators: [(S) => <div style={{ width: '40rem', height: '18rem', border: '1px solid var(--ygg-panel-border-color)', borderRadius: '0.5rem', overflow: 'hidden' }}><S /></div>],
};
export default meta;
type Story = StoryObj<typeof Splitter>;

export const Horizontal: Story = { args: { children: [pane('Explorer'), pane('Editor')], defaultValue: 30 } };
export const Vertical: Story = { args: { orientation: 'vertical', children: [pane('Editor'), pane('Terminal')], defaultValue: 65 } };

/** The collapsed pane stays mounted: type in the field, collapse, expand, and the text is still there. */
export const Collapsible: Story = {
  render: () => {
    const [collapsed, setCollapsed] = useState<'first' | 'second' | false>(false);
    return (
      <div style={{ display: 'grid', gridTemplateRows: 'auto 1fr', height: '100%' }}>
        <div style={{ display: 'flex', gap: '0.5rem', padding: '0.5rem' }}>
          {(['first', 'second', false] as const).map((c) => (
            <Button key={String(c)} size="small" variant={collapsed === c ? 'primary' : 'default'} onClick={() => setCollapsed(c)}>
              {c === false ? 'both' : `collapse ${c}`}
            </Button>
          ))}
        </div>
        <Splitter collapsed={collapsed} defaultValue={40}>
          <div style={{ padding: '1rem' }}><input aria-label="first pane field" defaultValue="state survives" /></div>
          {pane('Second')}
        </Splitter>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'collapse first' }));
    expect(canvas.queryByRole('separator')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'both' }));
    expect(canvas.getByRole('separator')).toBeInTheDocument();
    expect(canvas.getByLabelText('first pane field')).toHaveValue('state survives');
  },
};

export const TestRef: StoryObj = {
  name: 'Test: ref reaches the element that takes the props',
  render: () => <Splitter ref={(el) => { el?.setAttribute('data-ref', 'yes'); }} data-testid="panel"><p>One</p><p>Two</p></Splitter>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('panel')).toHaveAttribute('data-ref', 'yes');
  },
};

export const TestNested: StoryObj = {
  name: 'Test: One inside another doesn\u2019t scroll',
  render: () => (
    <div style={{ height: 240 }}>
      <Splitter orientation="vertical" handleLabel="Outer">
        <Splitter handleLabel="Beside">
          <div>a</div>
          <div>b</div>
        </Splitter>
        <Splitter orientation="vertical" handleLabel="Below">
          <div>c</div>
          <div>d</div>
        </Splitter>
      </Splitter>
    </div>
  ),
  play: async ({ canvas }) => {
    const [top, , bottom] = canvas.getByRole('separator', { name: 'Outer' }).parentElement!.children;
    for (const pane of [top!, bottom!]) {
      await expect(pane.scrollHeight).toBe(pane.clientHeight);
      await expect(pane.scrollWidth).toBe(pane.clientWidth);
    }
  },
};
