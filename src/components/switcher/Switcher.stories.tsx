import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Switcher } from './Switcher';

const meta: Meta<typeof Switcher> = { title: 'Components/Switcher', component: Switcher };
export default meta;
type Story = StoryObj;

const Box = ({ children, h }: { children?: ReactNode; h?: string }) => (
  <div style={{ padding: '0.75rem 1rem', height: h, background: 'var(--ygg-surface-raised-color)', borderRadius: '0.25rem' }}>{children}</div>
);

const Three = () => <Switcher threshold="30rem"><Box>One</Box><Box>Two</Box><Box>Three</Box></Switcher>;

export const Default: Story = { render: () => <Three /> };

export const TestSwitchesAtOnce: Story = {
  name: 'Test: Switches at once',
  render: () => (
    <>
      <div style={{ width: '31rem' }} data-testid="wide"><Three /></div>
      <div style={{ width: '29rem' }} data-testid="narrow"><Three /></div>
    </>
  ),
  play: async ({ canvas }) => {
    const boxes = (id: string) => ['One', 'Two', 'Three'].map((t) => within(canvas.getByTestId(id)).getByText(t).getBoundingClientRect());
    const wide = boxes('wide');
    expect(new Set(wide.map((b) => b.top)).size).toBe(1);
    expect(Math.abs(wide[0].width - wide[2].width)).toBeLessThan(1);
    const narrow = boxes('narrow');
    expect(new Set(narrow.map((b) => b.top)).size).toBe(3);
    expect(Math.round(narrow[0].width)).toBe(464);
  },
};
