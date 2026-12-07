import {
  Alert, AlertDialog, Banner, Button, Callout, CommandPalette, ContextMenu, Dialog, Drawer, Dropdown, EmptyState,
  ErrorState, HoverCard, Menu, MenuDivider, MenuItem, Popover, Sheet, Skeleton, Spinner, Stack, Text, Tooltip, Tour,
  useToast,
} from '@mozabes/ygg-ui';
import { useState, type ReactNode } from 'react';
import type { Demo } from './shared';

/** A button that opens something, and hands it the way to close. */
function Opens({ label, children }: { label: string; children: (open: boolean, close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen((o) => !o)}>{label}</Button>
      {children(open, () => setOpen(false))}
    </>
  );
}

function Toasts() {
  const { toast } = useToast();
  return <Button onClick={() => toast({ title: 'Lineup saved', variant: 'success' })}>Show a toast</Button>;
}

const MENU = <Menu><MenuItem>Rename</MenuItem><MenuItem shortcut="⌘D">Duplicate</MenuItem><MenuDivider /><MenuItem danger>Delete</MenuItem></Menu>;

export const OVERLAYS: Demo[] = [
  { id: 'dialog', name: 'Dialog', render: () => <Opens label="Open dialog">{(open, close) => <Dialog open={open} onClose={close} label="Edit team" footer={<Button variant="primary" onClick={close}>Done</Button>}><Text>Press Escape to close.</Text></Dialog>}</Opens> },
  { id: 'alert-dialog', name: 'AlertDialog', render: () => <Opens label="Delete game">{(open, close) => <AlertDialog open={open} label="Delete this game?" description="Its stats go with it." confirmLabel="Delete game" variant="danger" onConfirm={close} onCancel={close} />}</Opens> },
  { id: 'drawer', name: 'Drawer', render: () => <Opens label="Open drawer">{(open, close) => <Drawer open={open} onClose={close} label="Filters"><Text>A modal panel from an edge.</Text></Drawer>}</Opens> },
  { id: 'sheet', name: 'Sheet', render: () => <Opens label="Toggle sheet">{(open, close) => <Sheet open={open} label="Notes"><Stack gap="small" padding="medium"><Text>The page stays usable.</Text><Button onClick={close}>Close</Button></Stack></Sheet>}</Opens> },
  { id: 'popover', name: 'Popover', render: () => <Popover trigger={<Button>Open popover</Button>}><Text>In the top layer, so nothing clips it.</Text></Popover> },
  { id: 'tooltip', name: 'Tooltip', render: () => <Tooltip content="Shows on focus too"><Button>Hover or focus me</Button></Tooltip> },
  { id: 'hover-card', name: 'HoverCard', render: () => <HoverCard trigger={<Button variant="text">@falcons</Button>}><Text>Under 7s, spring season.</Text></HoverCard> },
  { id: 'dropdown', name: 'Dropdown', render: () => <Dropdown trigger={<Button caret>Actions</Button>}>{MENU}</Dropdown> },
  { id: 'menu', name: 'Menu', render: () => MENU },
  { id: 'context-menu', name: 'ContextMenu', render: () => <ContextMenu menu={MENU}><Stack padding="large" className="dropZone"><Text align="center">Right-click here</Text></Stack></ContextMenu> },
  { id: 'command-palette', name: 'CommandPalette', render: () => <Opens label="Open command palette">{(open, close) => <CommandPalette hotkey="" open={open} onOpenChange={(o) => !o && close()} commands={[{ id: 'new', label: 'New game', onSelect: close }, { id: 'invite', label: 'Invite a player', onSelect: close }]} />}</Opens> },
  { id: 'tour', name: 'Tour', render: () => <Opens label="Start the tour">{(open, close) => <Tour open={open} onClose={close} steps={[{ title: 'Welcome', content: 'A short walk around.' }, { title: 'That’s it', content: 'Two steps is plenty.' }]} />}</Opens> },
  { id: 'toast', name: 'Toast', render: () => <Toasts /> },
  { id: 'alert', name: 'Alert', render: () => <Alert variant="warning" title="Unsaved changes">Leaving now discards them.</Alert> },
  { id: 'banner', name: 'Banner', render: () => <Banner variant="primary" actions={<Button size="small">Update</Button>}>A new version is ready.</Banner> },
  { id: 'callout', name: 'Callout', render: () => <Callout variant="success" title="Tip">Add the prop to the library.</Callout> },
  { id: 'spinner', name: 'Spinner', render: () => <Spinner label="Loading" /> },
  { id: 'skeleton', name: 'Skeleton', render: () => <Stack gap="small"><Skeleton width="60%" height="1.25rem" /><Skeleton height="0.8rem" /><Skeleton width="80%" height="0.8rem" /></Stack> },
  { id: 'empty-state', name: 'EmptyState', render: () => <EmptyState title="No games yet" description="Add the first one." /> },
  { id: 'error-state', name: 'ErrorState', render: () => <ErrorState title="Couldn’t load the roster" description="Check your connection and retry." /> },
];
