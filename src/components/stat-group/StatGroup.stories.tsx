import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stat } from '../stat/Stat';
import { StatGroup } from './StatGroup';

const meta: Meta<typeof StatGroup> = {
  title: 'Components/StatGroup',
  component: StatGroup,
};
export default meta;
type Story = StoryObj<typeof StatGroup>;

const record = (
  <>
    <Stat label="Won" value={5} />
    <Stat label="Drew" value={2} />
    <Stat label="Lost" value={2} />
    <Stat label="Goals" value="31–22" />
  </>
);

export const Divided: Story = {
  args: { divided: true, children: record },
  decorators: [(S) => <div style={{ maxWidth: 420 }}><S /></div>],
};

export const Tiles: Story = {
  args: { children: record },
  decorators: [(S) => <div style={{ maxWidth: 420 }}><S /></div>],
};

export const LeftAligned: Story = {
  args: {
    divided: true,
    align: 'start',
    children: (
      <>
        <Stat label="Revenue" value="$12.4k" delta="+12%" trend="up" />
        <Stat label="Orders" value="318" delta="-3%" trend="down" />
        <Stat label="Refunds" value="4" delta="+1" trend="up" upIsGood={false} />
      </>
    ),
  },
  decorators: [(S) => <div style={{ maxWidth: 560 }}><S /></div>],
};

/** At 220px four cells can't sit in a row: the group wraps to two rows and the dividers hold. */
export const WrapsWhenNarrow: Story = {
  args: { divided: true, children: record },
  decorators: [(S) => <div data-testid="narrow" style={{ width: 220 }}><S /></div>],
  play: async ({ canvasElement }) => {
    const narrow = within(canvasElement).getByTestId('narrow');
    const group = within(narrow).getByRole('group');
    await expect(group.scrollWidth).toBeLessThanOrEqual(group.clientWidth);
    const tops = new Set(Array.from(group.children).map((c) => Math.round(c.getBoundingClientRect().top)));
    await expect(tops.size).toBe(2);
  },
};
