import { useState } from 'react';
import { AlertDialog, Button } from '@mozabes/ygg-ui';

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>Delete game</Button>
      <AlertDialog
        open={open}
        label="Delete this game?"
        description="Its stats go with it."
        confirmLabel="Delete game"
        variant="danger"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
