import { Button, ConfirmProvider, useConfirm } from '@mozabes/ygg-ui';

// Put ConfirmProvider once at the app root; call confirm(options, onYes) instead of window.confirm.
function RemoveButton({ onRemove }: { onRemove: () => void }) {
  const confirm = useConfirm();
  const ask = () => confirm({ label: 'Remove this player?', description: 'Their stats go too.', confirmLabel: 'Remove', variant: 'danger' }, onRemove);
  return <Button variant="danger" onClick={ask}>Remove</Button>;
}

export function Example() {
  return (
    <ConfirmProvider>
      <RemoveButton onRemove={() => {}} />
    </ConfirmProvider>
  );
}
