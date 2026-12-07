import { ActionsCell, EmptyState, StatusCell, Table, TrashIcon, UserCell } from '@mozabes/ygg-ui';

interface Player {
  id: number;
  name: string;
  goals: number;
  fit: boolean;
}

export function Example({ players, remove }: { players: Player[]; remove: (player: Player) => void }) {
  return (
    <Table<Player>
      rows={players}
      rowKey="id"
      emptyMessage={<EmptyState title="No players" description="Add the first one." />}
      columns={[
        { key: 'name', label: 'Player', sortable: true, render: (p) => <UserCell name={p.name} /> },
        { key: 'goals', label: 'Goals', sortable: true, align: 'end' },
        { key: 'fit', label: 'Status', render: (p) => <StatusCell label={p.fit ? 'Fit' : 'Out'} variant={p.fit ? 'success' : 'danger'} dot /> },
        { key: 'actions', label: '', align: 'end', render: (p) => <ActionsCell actions={[{ label: `Remove ${p.name}`, icon: <TrashIcon />, onClick: () => remove(p), variant: 'danger' }]} /> },
      ]}
    />
  );
}
