// A searchable, sortable list with add (dialog), remove (confirmation), toasts and empty states.
// App root: import '@mozabes/ygg-ui/styles'; wrap in <ToastProvider> and <ConfirmProvider>.
import { useId, useState, type FormEvent } from 'react';
import {
  ActionsCell, Button, Container, Dialog, EmptyState, Form, Input, PageHeader, SearchInput, Select, Stack, StatusCell,
  Table, TrashIcon, useConfirm, useToast,
} from '@mozabes/ygg-ui';

interface Player {
  id: number;
  name: string;
  position: string;
  available: boolean;
}

export function RosterPage({ initial }: { initial: Player[] }) {
  const [players, setPlayers] = useState(initial);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [openings, setOpenings] = useState(0);
  const [error, setError] = useState('');
  const formId = useId();
  const confirm = useConfirm();
  const { toast } = useToast();
  const shown = players.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));

  const open = () => {
    setError('');
    setOpenings(openings + 1); // a fresh form each time: Dialog keeps its children mounted
    setAdding(true);
  };
  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    if (!name) return setError('Enter a name');
    setPlayers([...players, { id: Date.now(), name, position: String(data.get('position')), available: true }]);
    setAdding(false);
    toast({ title: `${name} added`, variant: 'success' });
  };
  const remove = (player: Player) =>
    confirm({ label: `Remove ${player.name}?`, confirmLabel: 'Remove', variant: 'danger' }, () => {
      setPlayers((all) => all.filter((p) => p.id !== player.id));
      toast({ title: `${player.name} removed` });
    });

  return (
    <main>
      <Container>
        <Stack gap="large" padding="large">
          <PageHeader title="Roster" subtitle={`${players.length} players`} actions={<Button variant="primary" onClick={open}>Add player</Button>} />
          <SearchInput label="Search players" value={query} onChange={(e) => setQuery(e.target.value)} />
          <Table<Player>
            rows={shown}
            rowKey="id"
            emptyMessage={
              <EmptyState title={query ? 'No match' : 'No players yet'} description={query ? 'Try another name.' : 'Add your first player.'} />
            }
            columns={[
              { key: 'name', label: 'Name', sortable: true },
              { key: 'position', label: 'Position', sortable: true },
              { key: 'available', label: 'Status', render: (p) => <StatusCell label={p.available ? 'Available' : 'Out'} variant={p.available ? 'success' : 'danger'} dot /> },
              { key: 'actions', label: '', align: 'end', render: (p) => <ActionsCell actions={[{ label: `Remove ${p.name}`, icon: <TrashIcon />, variant: 'danger', onClick: () => remove(p) }]} /> },
            ]}
          />
        </Stack>
        <Dialog open={adding} onClose={() => setAdding(false)} label="Add player" footer={<Button variant="primary" type="submit" form={formId}>Add player</Button>}>
          <Form id={formId} key={openings} onSubmit={add} noValidate>
            <Input label="Name" name="name" error={error} />
            <Select label="Position" name="position">
              <option>Keeper</option>
              <option>Defender</option>
              <option>Forward</option>
            </Select>
          </Form>
        </Dialog>
      </Container>
    </main>
  );
}
