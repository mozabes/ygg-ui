import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { SimpleTable } from './SimpleTable';

const meta: Meta<typeof SimpleTable> = { title: 'Data/SimpleTable', component: SimpleTable };
export default meta;
type Story = StoryObj<typeof SimpleTable>;

const body = (
  <>
    <thead>
      <tr>
        <th>Scene</th>
        <th data-align="end">Load</th>
        <th data-align="end">Frame</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>loader</td>
        <td data-align="end">2.6 ms</td>
        <td data-align="end">0.16 ms</td>
      </tr>
      <tr>
        <td>orbits</td>
        <td data-align="end">5.1 ms</td>
        <td data-align="end">0.29 ms</td>
      </tr>
    </tbody>
  </>
);

export const Default: Story = {
  render: (args) => <SimpleTable {...args}>{body}</SimpleTable>,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('table')).toBeVisible();
    await expect(c.getAllByRole('row')).toHaveLength(3);
    await expect(c.getByText('2.6 ms')).toHaveAttribute('data-align', 'end');
  },
};

export const StripedCompactWithCaption: Story = {
  render: () => (
    <SimpleTable striped density="compact" caption="Median of three runs">
      {body}
    </SimpleTable>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Median of three runs')).toBeVisible();
  },
};

export const Unframed: Story = {
  render: () => <SimpleTable bordered={false}>{body}</SimpleTable>,
};

/** A printed table: plain header over a heavy rule, middle-aligned rows, mono tabular figures. */
export const Printed: Story = {
  render: () => (
    <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono>
      {body}
    </SimpleTable>
  ),
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector('table')!;
    const th = table.querySelector('thead th')!;
    await expect(getComputedStyle(th).backgroundColor).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
    await expect(getComputedStyle(th).borderBottomWidth).toBe('2px');
    await expect(getComputedStyle(table.querySelector('td')!).verticalAlign).toBe('middle');
    await expect(getComputedStyle(table).fontVariantNumeric).toContain('tabular-nums');
  },
};
