import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import {
  BackToTop, Button, Card, Checkbox, CheckboxGroup, Combobox, DatePicker, DescriptionList, Dropdown, ErrorState, FileUpload, HoverCard,
  Input, MediaPlayer, Menu, MenuDivider, MenuItem, MenuLabel, Menubar, MultiSelect, NavigationMenu, NumberInput, PasswordInput, PinInput,
  Popover, Progress, Range, RangeSlider, Rating, Stack, Table, TableOfContents, TagsInput, Textarea, TimePicker, Timeline, Toolbar,
  ToolbarSeparator, Tooltip, TreeView, VerticalTabs, WindowFrame,
} from '../ygg';

/** Part names are public API: apps style by them, so one going missing is a breaking change. */
const meta: Meta = {
  title: 'Foundations/Parts',
  // Only the names are under test here; each component's own stories check the rest.
  parameters: { a11y: { test: 'off' } },
};
export default meta;

const options = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];

export const TestNames: StoryObj = {
  name: 'Test: Names',
  render: () => (
    <Stack>
      <Input label="l" helpText="h" /> <Textarea label="l" /> <PasswordInput label="l" /> <NumberInput label="l" /> <TagsInput label="l" />
      <Checkbox label="l" /> <CheckboxGroup label="l" options={options} /> <Range label="l" /> <RangeSlider label="l" /> <PinInput aria-label="l" />
      <Combobox label="l" options={options} /> <MultiSelect label="l" options={options} /> <DatePicker label="l" /> <TimePicker label="l" /> <FileUpload label="l" />
      <Rating /> <Progress label="l" value={1} />
      <Card header="h" footer="f" image={<i />}>b</Card>
      <Popover trigger={<Button>p</Button>}>p</Popover> <Tooltip content="t"><Button>t</Button></Tooltip> <HoverCard trigger={<Button>h</Button>}>h</HoverCard>
      <Dropdown trigger={<Button>d</Button>}><Menu><MenuLabel>l</MenuLabel><MenuItem label="i" /><MenuDivider /></Menu></Dropdown>
      <Menubar menus={[{ label: 'm', items: [{ label: 'i' }] }]} /> <NavigationMenu items={[{ label: 'n', items: [{ label: 'i' }] }]} />
      <Toolbar aria-label="t"><Button>b</Button><ToolbarSeparator /></Toolbar>
      <Table columns={[{ key: 'id', label: 'Id' }]} rows={[{ id: 1 }]} rowKey="id" />
      <TreeView label="t" nodes={[{ id: '1', label: 'n', children: [{ id: '2', label: 'c' }] }]} defaultExpanded={['1']} />
      <VerticalTabs items={[{ value: 'a', label: 'A', panel: 'a' }]} /> <TableOfContents items={[{ id: 'x', label: 'X' }]} />
      <DescriptionList items={[{ term: 't', description: 'd' }]} /> <Timeline items={[{ title: 't' }]} /> <ErrorState title="t" /> <WindowFrame title="w">w</WindowFrame>
      <MediaPlayer src="data:audio/wav;base64," type="audio" title="m" /> <BackToTop />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const here = new Set([...canvasElement.querySelectorAll<HTMLElement>('[data-slot]')].map((el) => el.dataset.slot));
    const names = `input input-label input-help input-input textarea textarea-input password-input-reveal number-input number-input-increase tags-input
      checkbox checkbox-group range range-input range-slider pin-input pin-input-box combobox combobox-input multi-select date-picker time-picker
      file-upload rating progress progress-track progress-bar card card-image card-header card-body card-footer popover popover-trigger tooltip hover-card
      dropdown dropdown-trigger menu menu-label menu-item menu-divider menubar navigation-menu navigation-menu-list navigation-menu-trigger
      toolbar toolbar-separator table tree-view tree-view-item tree-view-row tree-view-label tree-view-group
      vertical-tabs vertical-tabs-list vertical-tabs-tab vertical-tabs-panel table-of-contents table-of-contents-list table-of-contents-link
      description-list description-list-term description-list-description timeline timeline-item error-state window-frame window-frame-bar
      media-player media-player-media media-player-controls media-player-seek media-player-volume back-to-top`.split(/\s+/);
    expect(names.filter((n) => !here.has(n))).toEqual([]);
  },
};
