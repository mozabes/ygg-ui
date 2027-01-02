// The public types, used the way apps use them. Nothing here runs: `yarn test:types` checks it against
// `dist/ygg.d.ts`, which is what an app sees (needs `yarn build` first). If a line here stops compiling, so
// will an app. If a line marked `@ts-expect-error` starts compiling, a mistake is no longer caught.
/* oxlint-disable react/jsx-key -- these lists are never rendered */
import { createRef } from 'react';
import {
  Button, DatePicker, DateRangePicker, DateTimePicker, Dialog, Form, Input, MonthPicker, Select, Table, Tabs, TimePicker,
  type DateRange, type SortDir, type TableColumn,
} from '@mozabes/ygg-ui';

// ── Button ──────────────────────────────────────────────────────────

export const buttons = [
  <Button variant="primary" size="small" loading onClick={(e) => e.currentTarget.blur()}>Save</Button>,
  <Button ref={createRef<HTMLButtonElement>()} type="submit" form="f" className="c" data-id="1" aria-expanded>Save</Button>,
  <Button href="/x" target="_blank" download="file.txt" prefix={<i />}>Open</Button>,
  <Button square aria-label="Add" size="small"><i /></Button>,
  // @ts-expect-error not a variant
  <Button variant="secondary">Save</Button>,
  // @ts-expect-error sizes are words
  <Button size="sm">Save</Button>,
  // @ts-expect-error the ref is a button
  <Button ref={createRef<HTMLInputElement>()}>Save</Button>,
];

// ── Dialog ──────────────────────────────────────────────────────────

export const dialogs = [
  <Dialog open onClose={() => {}} label="Edit" size="large" footer={<Button>Save</Button>}>Body</Dialog>,
  // @ts-expect-error a modal closes with onClose
  <Dialog open onOpenChange={() => {}} label="Edit" />,
  // @ts-expect-error placement is for Drawer
  <Dialog open label="Edit" placement="end" />,
];

// ── Select ──────────────────────────────────────────────────────────

export const selects = [
  <Select label="Size" helpText="h" error="e" size="small" placeholder="Pick" value="a" onChange={(e) => e.target.value.trim()}><option value="a">A</option></Select>,
  <Select aria-label="Size" variant="button" inline ref={createRef<HTMLSelectElement>()} name="size" />,
  // @ts-expect-error it is a native select: onChange gets the event
  <Select onChange={(value: string) => value} />,
];

// ── Table ───────────────────────────────────────────────────────────

interface Player { id: number; name: string; goals: number }
const rows: Player[] = [];
const columns: TableColumn<Player>[] = [
  { key: 'name', label: 'Name', sortable: true, render: (row, i) => `${i} ${row.name}` },
  { key: 'goals', label: 'Goals', align: 'end', sortValue: (row) => row.goals, footer: 3 },
];

export const tables = [
  <Table rows={rows} columns={columns} rowKey="id" selectable onSelectionChange={(keys: Set<string | number>) => keys.size} />,
  // The row type reaches every callback without being written out.
  <Table rows={rows} rowKey="id" columns={[{ key: 'x', label: 'X', render: (r) => r.goals.toFixed(1) }]} onRowClick={(r) => r.name.trim()} renderExpanded={(r) => r.name} />,
  <Table rows={rows} columns={columns} sortKey="name" sortDir="desc" onSort={(key: string, dir: SortDir) => [key, dir]} pageSize={10} stickyHeader stickyColumn />,
  // @ts-expect-error not a field of the row
  <Table rows={rows} columns={columns} rowKey="nope" />,
  // @ts-expect-error not a field of the row
  <Table rows={rows} columns={[{ key: 'x', label: 'X', render: (r) => r.nope }]} />,
  // @ts-expect-error alignment is start, center or end
  <Table rows={rows} columns={[{ key: 'x', label: 'X', align: 'right' }]} />,
];

// ── Form ────────────────────────────────────────────────────────────

export const forms = [
  <Form errors={{ email: 'Taken' }} onSubmit={(e) => { e.preventDefault(); new FormData(e.currentTarget); }}><Input name="email" /></Form>,
  // @ts-expect-error messages are text
  <Form errors={{ email: true }} />,
];

// ── Tabs ────────────────────────────────────────────────────────────

export const tabs = [
  <Tabs tabs={[{ value: 'a', label: 'A', content: 'a' }, { value: 'b', label: <b>B</b>, disabled: true }]} defaultValue="a" onChange={(v) => v.trim()} />,
  <Tabs tabs={[{ value: 'a', label: 'A', href: '/a', end: true }]} variant="pill" label="Pages">{(v) => v.trim()}</Tabs>,
  // @ts-expect-error a tab needs a value
  <Tabs tabs={[{ label: 'A' }]} />,
];

// ── Dates ───────────────────────────────────────────────────────────

const range: DateRange | null = null;

export const dates = [
  <DatePicker label="Day" value="2026-01-31" min="2026-01-01" onChange={(v) => v.slice(0, 4)} clearable editable name="day" />,
  <DateRangePicker label="Days" value={range} onChange={(r: DateRange) => r} onClear={() => {}} />,
  <DateTimePicker label="When" value="2026-01-31T09:00" onChange={(v) => v.trim()} />,
  <MonthPicker label="Month" value="2026-01" onChange={(v) => v.trim()} />,
  <TimePicker label="Time" value="09:00" interval={15} onChange={(v) => v.trim()} />,
  // @ts-expect-error dates are YYYY-MM-DD text
  <DatePicker value={new Date()} />,
  // @ts-expect-error onChange gets the text, not an event
  <TimePicker onChange={(e: Event) => e} />,
];
