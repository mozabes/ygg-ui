import { FilterBar, SearchInput, Select, Text } from '@mozabes/ygg-ui';

export function Example() {
  return (
    <FilterBar
      search={<SearchInput aria-label="Search books" placeholder="Search titles" />}
      end={<Text as="span" size="small" tone="muted" numeric>214 books</Text>}
    >
      <Select aria-label="Genre"><option>All genres</option><option>Fiction</option></Select>
    </FilterBar>
  );
}
