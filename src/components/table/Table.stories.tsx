import { expect, fn, userEvent, within } from 'storybook/test';
import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Table,
  DateCell,
  EditableCell,
  StatusCell,
  NumberCell,
  UserCell,
  ActionsCell,
  type TableColumn,
  type TableAction,
} from './Table';

const meta: Meta<typeof Table> = {
  title: 'Components/Table',
  component: Table,
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof Table>;

// ── Sample data ───────────────────────────────────────────────────

interface Project {
  id: number;
  name: string;
  status: 'active' | 'paused' | 'archived' | 'draft';
  owner: { name: string; email: string };
  created: Date;
  updated: Date;
  tasks: number;
  budget: number;
}

const projects: Project[] = [
  {
    id: 1,
    name: 'Design System v2',
    status: 'active',
    owner: { name: 'Alex Johnson', email: 'alex@acme.com' },
    created: new Date('2024-01-15'),
    updated: new Date(Date.now() - 1000 * 60 * 45),
    tasks: 24,
    budget: 48000,
  },
  {
    id: 2,
    name: 'Marketing Site Rebrand',
    status: 'paused',
    owner: { name: 'Sam Rivera', email: 'sam@acme.com' },
    created: new Date('2024-03-02'),
    updated: new Date(Date.now() - 1000 * 60 * 60 * 3),
    tasks: 11,
    budget: 22500,
  },
  {
    id: 3,
    name: 'Mobile App Beta',
    status: 'active',
    owner: { name: 'Jordan Lee', email: 'jordan@acme.com' },
    created: new Date('2024-04-18'),
    updated: new Date(Date.now() - 1000 * 60 * 60 * 26),
    tasks: 57,
    budget: 130000,
  },
  {
    id: 4,
    name: 'API Gateway Migration',
    status: 'draft',
    owner: { name: 'Taylor Kim', email: 'taylor@acme.com' },
    created: new Date('2024-06-01'),
    updated: new Date(Date.now() - 1000 * 60 * 60 * 72),
    tasks: 3,
    budget: 15000,
  },
  {
    id: 5,
    name: 'Legacy Dashboard',
    status: 'archived',
    owner: { name: 'Alex Johnson', email: 'alex@acme.com' },
    created: new Date('2023-09-10'),
    updated: new Date('2024-02-28'),
    tasks: 88,
    budget: 67000,
  },
];

const statusVariantMap = {
  active: 'success',
  paused: 'warning',
  archived: 'neutral',
  draft: 'primary',
} as const;

const statusLabelMap = {
  active: 'Active',
  paused: 'Paused',
  archived: 'Archived',
  draft: 'Draft',
} as const;

// ── Default ───────────────────────────────────────────────────────

export const Default: Story = {
  render: () => {
    const columns: TableColumn<Project>[] = [
      {
        key: 'name',
        label: 'Project',
        render: row => <strong style={{ color: 'var(--ygg-text-strong)' }}>{row.name}</strong>,
      },
      {
        key: 'status',
        label: 'Status',
        render: row => (
          <StatusCell
            label={statusLabelMap[row.status]}
            variant={statusVariantMap[row.status]}
          />
        ),
      },
      { key: 'tasks', label: 'Tasks' },
    ];

    return <Table columns={columns} rows={projects} rowKey="id" />;
  },
};

// ── Full featured ─────────────────────────────────────────────────

export const FullFeatured: Story = {
  render: () => {
    const [data, setData] = useState(projects);
    const [sortKey, setSortKey] = useState('name');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
    const [selected, setSelected] = useState<Set<string | number>>(new Set());

    const handleSort = (key: string, dir: 'asc' | 'desc') => {
      setSortKey(key);
      setSortDir(dir);
      setData(prev => [...prev].sort((a, b) => {
        const av = a[key as keyof Project];
        const bv = b[key as keyof Project];
        const cmp = String(av) < String(bv) ? -1 : String(av) > String(bv) ? 1 : 0;
        return dir === 'asc' ? cmp : -cmp;
      }));
    };

    const handleDelete = (id: number) => {
      setData(prev => prev.filter(r => r.id !== id));
      setSelected(prev => { const n = new Set(prev); n.delete(id); return n; });
    };

    const columns: TableColumn<Project>[] = [
      {
        key: 'name',
        label: 'Project',
        sortable: true,
        render: row => (
          <UserCell
            name={row.name}
            email={`${row.tasks} tasks`}
          />
        ),
      },
      {
        key: 'owner',
        label: 'Owner',
        render: row => (
          <UserCell name={row.owner.name} email={row.owner.email} />
        ),
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: row => (
          <StatusCell
            label={statusLabelMap[row.status]}
            variant={statusVariantMap[row.status]}
          />
        ),
      },
      {
        key: 'updated',
        label: 'Last Updated',
        sortable: true,
        render: row => <DateCell value={row.updated} relative />,
      },
      {
        key: 'budget',
        label: 'Budget',
        sortable: true,
        render: row => (
          <NumberCell
            value={row.budget}
            format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
          />
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        width: '6rem',
        render: row => {
          const actions: TableAction[] = [
            {
              label: 'Edit',
              icon: (
                <>
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </>
              ),
              onClick: () => alert(`Edit ${row.name}`),
            },
            {
              label: 'Delete',
              variant: 'danger',
              icon: (
                <>
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                </>
              ),
              onClick: () => handleDelete(row.id),
            },
          ];
          return <ActionsCell actions={actions} />;
        },
      },
    ];

    return (
      <Table
        columns={columns}
        rows={data}
        rowKey="id"
        selectable
        selectedKeys={selected}
        onSelectionChange={setSelected}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={handleSort}
      />
    );
  },
};

// ── Cell types showcase ───────────────────────────────────────────

interface SampleRow {
  id: number;
  user: { name: string; email: string };
  date: Date;
  status: 'active' | 'paused' | 'archived' | 'draft';
  amount: number;
  note: string;
}

export const CellTypes: Story = {
  render: () => {
    const [rows, setRows] = useState<SampleRow[]>([
      {
        id: 1,
        user: { name: 'Alex Johnson', email: 'alex@acme.com' },
        date: new Date(Date.now() - 1000 * 60 * 30),
        status: 'active',
        amount: 4200,
        note: 'Initial contract signed',
      },
      {
        id: 2,
        user: { name: 'Sam Rivera', email: 'sam@acme.com' },
        date: new Date(Date.now() - 1000 * 60 * 60 * 5),
        status: 'paused',
        amount: 1875,
        note: '',
      },
      {
        id: 3,
        user: { name: 'Jordan Lee', email: 'jordan@acme.com' },
        date: new Date('2024-11-03'),
        status: 'draft',
        amount: 9999,
        note: 'Pending legal review',
      },
      {
        id: 4,
        user: { name: 'Taylor Kim', email: 'taylor@acme.com' },
        date: new Date('2023-06-22'),
        status: 'archived',
        amount: 0,
        note: '',
      },
    ]);

    const updateNote = (id: number, note: string) => {
      setRows(prev => prev.map(r => r.id === id ? { ...r, note } : r));
    };

    const actions: TableAction[] = [
      {
        label: 'View',
        icon: (
          <>
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </>
        ),
        onClick: () => {},
      },
      {
        label: 'Remove',
        variant: 'danger',
        icon: (
          <>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </>
        ),
        onClick: () => {},
      },
    ];

    const columns: TableColumn<SampleRow>[] = [
      {
        key: 'user',
        label: 'User',
        render: row => <UserCell name={row.user.name} email={row.user.email} />,
      },
      {
        key: 'date',
        label: 'Date',
        render: row => <DateCell value={row.date} relative />,
      },
      {
        key: 'status',
        label: 'Status',
        render: row => (
          <StatusCell
            label={statusLabelMap[row.status]}
            variant={statusVariantMap[row.status]}
          />
        ),
      },
      {
        key: 'amount',
        label: 'Amount',
        render: row => (
          <NumberCell
            value={row.amount}
            format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
          />
        ),
      },
      {
        key: 'note',
        label: 'Note (editable)',
        render: row => (
          <EditableCell
            value={row.note}
            placeholder="Add a note…"
            onChange={v => updateNote(row.id, v)}
          />
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        width: '5rem',
        render: () => <ActionsCell actions={actions} />,
      },
    ];

    return <Table columns={columns} rows={rows} rowKey="id" />;
  },
};

// ── Date cell formats ─────────────────────────────────────────────

export const DateCells: Story = {
  render: () => {
    const now = new Date();
    const recent = new Date(Date.now() - 1000 * 60 * 90);
    const yesterday = new Date(Date.now() - 1000 * 60 * 60 * 30);

    interface DateRow { id: number; label: string; date: Date; }
    const rows: DateRow[] = [
      { id: 1, label: 'Date only', date: now },
      { id: 2, label: 'Date + time', date: now },
      { id: 3, label: 'Relative (recent)', date: recent },
      { id: 4, label: 'Relative (yesterday)', date: yesterday },
      { id: 5, label: 'Null value', date: null as unknown as Date },
    ];

    const columns: TableColumn<DateRow>[] = [
      { key: 'label', label: 'Format' },
      {
        key: 'date_only',
        label: 'date',
        render: row => <DateCell value={row.date} format="date" />,
      },
      {
        key: 'date_datetime',
        label: 'datetime',
        render: row => <DateCell value={row.date} format="datetime" />,
      },
      {
        key: 'date_relative',
        label: 'relative',
        render: row => <DateCell value={row.date} relative />,
      },
    ];

    return <Table columns={columns} rows={rows} rowKey="id" />;
  },
};

// ── Selectable ────────────────────────────────────────────────────

export const Selectable: Story = {
  render: () => {
    const [selected, setSelected] = useState<Set<string | number>>(new Set([1, 3]));

    const columns: TableColumn<Project>[] = [
      {
        key: 'name',
        label: 'Project',
        render: row => <strong style={{ color: 'var(--ygg-text-strong)' }}>{row.name}</strong>,
      },
      {
        key: 'status',
        label: 'Status',
        render: row => (
          <StatusCell label={statusLabelMap[row.status]} variant={statusVariantMap[row.status]} />
        ),
      },
      {
        key: 'owner',
        label: 'Owner',
        render: row => <UserCell name={row.owner.name} email={row.owner.email} />,
      },
      {
        key: 'created',
        label: 'Created',
        render: row => <DateCell value={row.created} />,
      },
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Table
          columns={columns}
          rows={projects}
          rowKey="id"
          selectable
          selectedKeys={selected}
          onSelectionChange={setSelected}
        />
        <p style={{ fontFamily: 'var(--ygg-font-sans)', fontSize: '0.875rem', color: 'var(--ygg-text-muted, hsl(240 5% 65%))' }}>
          {selected.size} row{selected.size !== 1 ? 's' : ''} selected: [{[...selected].join(', ')}]
        </p>
      </div>
    );
  },
};

// ── Sortable ──────────────────────────────────────────────────────

export const Sortable: Story = {
  render: () => {
    const [data, setData] = useState(projects);
    const [sortKey, setSortKey] = useState<string>('name');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

    const handleSort = (key: string, dir: 'asc' | 'desc') => {
      setSortKey(key);
      setSortDir(dir);
      setData(prev => [...prev].sort((a, b) => {
        const av = a[key as keyof Project];
        const bv = b[key as keyof Project];
        const cmp = String(av) < String(bv) ? -1 : String(av) > String(bv) ? 1 : 0;
        return dir === 'asc' ? cmp : -cmp;
      }));
    };

    const columns: TableColumn<Project>[] = [
      {
        key: 'name',
        label: 'Project',
        sortable: true,
        render: row => <strong style={{ color: 'var(--ygg-text-strong)' }}>{row.name}</strong>,
      },
      {
        key: 'status',
        label: 'Status',
        sortable: true,
        render: row => (
          <StatusCell label={statusLabelMap[row.status]} variant={statusVariantMap[row.status]} />
        ),
      },
      {
        key: 'budget',
        label: 'Budget',
        sortable: true,
        render: row => (
          <NumberCell
            value={row.budget}
            format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
          />
        ),
      },
      {
        key: 'updated',
        label: 'Updated',
        sortable: true,
        render: row => <DateCell value={row.updated} relative />,
      },
    ];

    return (
      <Table
        columns={columns}
        rows={data}
        rowKey="id"
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={handleSort}
      />
    );
  },
};

// ── Empty state ───────────────────────────────────────────────────

export const EmptyState: Story = {
  render: () => {
    const columns: TableColumn<Project>[] = [
      { key: 'name', label: 'Project' },
      { key: 'status', label: 'Status' },
      { key: 'owner', label: 'Owner' },
    ];
    return (
      <Table
        columns={columns}
        rows={[]}
        emptyMessage="No projects found. Create one to get started."
      />
    );
  },
};

export const Expandable: StoryObj = {
  name: 'Test: Expandable rows',
  render: () => (
    <Table
      bordered={false}
      rowKey="id"
      rows={[{ id: 1, day: 'Monday' }, { id: 2, day: 'Tuesday' }]}
      columns={[{ key: 'day', label: 'Day' }]}
      renderExpanded={(row) => `Details of ${row.day}`}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: 'Details for row 1' });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('Details of Monday')).toBeInTheDocument();
    // The row itself toggles too.
    await userEvent.click(canvas.getByText('Monday'));
    await expect(canvas.queryByText('Details of Monday')).not.toBeInTheDocument();
  },
};

const people = [
  { id: 'c', name: 'Cleo', age: 31 as number | null },
  { id: 'a', name: 'Ada', age: null },
  { id: 'b', name: 'Bo', age: 24 },
];
const names = (root: HTMLElement) => [...root.querySelectorAll('[data-slot="table-row"]')].map((r) => r.querySelector('[data-slot="table-cell"]')!.textContent);
const peopleColumns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'age', label: 'Age', sortable: true, align: 'end' as const },
];

export const TestSelectionFollowsRow: StoryObj = {
  name: 'Test: Selection stays with its row when sorting',
  render: () => <Table columns={peopleColumns} rows={people} selectable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select row 1' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Name' }));
    await expect(names(canvasElement)).toEqual(['Ada', 'Bo', 'Cleo']);
    const checked = canvas.getByRole('checkbox', { checked: true });
    await expect(checked.closest('tr')).toHaveTextContent('Cleo');
  },
};

export const TestEmptyLast: StoryObj = {
  name: 'Test: Empty values sort last both ways',
  render: () => <Table columns={peopleColumns} rows={people} rowKey="id" />,
  play: async ({ canvasElement }) => {
    const age = within(canvasElement).getByRole('button', { name: 'Age' });
    await userEvent.click(age);
    await expect(names(canvasElement)).toEqual(['Bo', 'Cleo', 'Ada']);
    await userEvent.click(age);
    await expect(names(canvasElement)).toEqual(['Cleo', 'Bo', 'Ada']);
  },
};

const opened = fn();

export const TestRowKeyboard: StoryObj = {
  name: 'Test: Clickable rows work from the keyboard',
  render: () => <Table columns={peopleColumns} rows={people} rowKey="id" onRowClick={(row) => opened(row.name)} rowProps={(row) => ({ 'data-person': row.id })} />,
  play: async ({ canvasElement }) => {
    opened.mockClear();
    await userEvent.tab(); // Name header
    await userEvent.tab(); // Age header
    await userEvent.tab();
    await expect(document.activeElement).toHaveAttribute('data-person', 'c');
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(opened.mock.calls.flat()).toEqual(['Cleo', 'Ada']);
    await expect(canvasElement.querySelector('[data-person="a"]')).toBe(document.activeElement);
  },
};

/** `pageSize` adds the controls. From a server, pass the page's rows with `rowCount`. A column's `footer` is a total. */
export const Pages: StoryObj = {
  render: () => (
    <Table
      columns={[{ key: 'n', label: 'Round', sortable: true, footer: 'Total' }, { key: 'points', label: 'Points', align: 'end', footer: 325 }]}
      rows={Array.from({ length: 25 }, (_, i) => ({ n: i + 1, points: i + 1 }))}
      rowKey="n"
      pageSize={10}
      selectable
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select row 2' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Page 3' }));
    await expect(canvas.getByText('21–25 of 25')).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll('[data-slot="table-row"]')).toHaveLength(5);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select all rows on this page' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Page 1' }));
    await expect(canvas.getByRole('checkbox', { name: 'Select row 2' })).toBeChecked();
    await expect(canvas.getByRole('checkbox', { name: 'Select row 1' })).not.toBeChecked();
  },
};

export const TestPlainDate: StoryObj = {
  name: 'Test: DateCell keeps a plain date on its day',
  render: () => <DateCell value="2026-03-10" locale="en-US" />,
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector('time')!;
    await expect(time).toHaveTextContent('Mar 10, 2026');
    await expect(time).toHaveAttribute('datetime', '2026-03-10');
  },
};

const rowPressed = fn();
export const TestEditInClickableRow: Story = {
  name: 'Test: Editing is not a row click',
  render: () => (
    <Table rowKey="id" rows={[{ id: 1 }]} onRowClick={rowPressed} columns={[{ key: 'id', label: 'Name', render: () => <EditableCell value="Ana" /> }]} />
  ),
  play: async ({ canvas }) => {
    rowPressed.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Edit: Ana' }));
    await userEvent.click(canvas.getByRole('textbox'));
    expect(rowPressed).not.toHaveBeenCalled();
  },
};

/** On a phone the names stay put while the numbers scroll under them. */
export const StickyColumn: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Table
        stickyColumn
        stickyHeader
        striped
        selectable
        rowKey="id"
        rows={[{ id: 1, name: 'Ana Torres' }, { id: 2, name: 'Ben Okafor' }, { id: 3, name: 'Cleo Park' }]}
        columns={[
          { key: 'name', label: 'Player', sortable: true, footer: 'Total' },
          ...['Games', 'Minutes', 'Goals', 'Assists', 'Saves'].map((label, i) => ({ key: label, label, align: 'end' as const, render: () => i * 12, footer: i * 36 })),
        ]}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const wrap = canvasElement.querySelector('[data-slot="table"]')!;
    wrap.scrollLeft = 200;
    const left = wrap.getBoundingClientRect().left + 1;
    for (const cell of [canvas.getByRole('columnheader', { name: 'Player' }), canvas.getByRole('cell', { name: 'Ana Torres' }), canvas.getByRole('cell', { name: 'Total' })]) {
      const box = cell.getBoundingClientRect();
      await expect(Math.abs(box.left - left)).toBeLessThanOrEqual(1);
      // On top, and solid, so nothing scrolls through it.
      const top = document.elementFromPoint(box.left + 6, box.top + box.height / 2);
      await expect(cell.contains(top)).toBe(true);
      await expect(getComputedStyle(cell).backgroundColor).toMatch(/^rgb\(|^color\(srgb [^/]*\)$/);
    }
    wrap.scrollLeft = 0;
  },
};
