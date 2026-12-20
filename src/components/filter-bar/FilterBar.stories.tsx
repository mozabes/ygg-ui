import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { FilterBar } from './FilterBar';
import { SearchInput } from '../search-input/SearchInput';
import { Select } from '../select/Select';
import { ToggleGroup } from '../toggle-group/ToggleGroup';
import { Text } from '../typography/Typography';

const meta: Meta<typeof FilterBar> = { title: 'Components/FilterBar', component: FilterBar };
export default meta;
type Story = StoryObj<typeof FilterBar>;

const bar = (
  <FilterBar search={<SearchInput aria-label="Search books" placeholder="Search titles and authors" />} end={<Text as="span" size="small" tone="muted" numeric>214 books</Text>}>
    <ToggleGroup aria-label="Kind" defaultValue="all" options={[{ value: 'all', label: 'All' }, { value: 'fiction', label: 'Fiction' }]} />
    <Select aria-label="Genre"><option>All genres</option><option>A genre with a remarkably long name that goes on</option></Select>
    <Select aria-label="Author"><option>All authors</option></Select>
  </FilterBar>
);

export const Default: Story = { render: () => bar };

export const TestWidths: Story = {
  name: 'Test: Steady widths, and it wraps',
  render: () => <>{[60, 18].map((w) => <div key={w} data-testid={`w${w}`} style={{ width: `${w}rem`, marginBottom: '2rem' }}>{bar}</div>)}</>,
  play: async ({ canvas }) => {
    const wide = canvas.getByTestId('w60');
    const select = wide.querySelector('[data-slot="select"]')!.getBoundingClientRect();
    await expect(select.width).toBeLessThanOrEqual(12 * 16 + 1);
    await expect(select.width).toBeGreaterThan(8 * 16 - 1);
    // All on one line, with the count at the far end.
    await expect(wide.offsetHeight).toBeLessThan(60);
    const phone = canvas.getByTestId('w18');
    await expect(phone.scrollWidth).toBeLessThanOrEqual(phone.clientWidth);
    await expect(phone.offsetHeight).toBeGreaterThan(100);
    // Filters share lines: fewer lines than there are controls.
    const items = [...phone.querySelector('[role="group"]')!.children];
    await expect(new Set(items.map((x) => Math.round(x.getBoundingClientRect().top / 20))).size).toBeLessThan(items.length);
  },
};

export const TestNarrow: Story = {
  name: 'Test: Fits a narrow box',
  render: () => (
    <div data-testid="box" style={{ width: 220 }}>
      <FilterBar search={<SearchInput aria-label="Search" />} />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box');
    expect(box.scrollWidth).toBe(box.clientWidth);
  },
};
