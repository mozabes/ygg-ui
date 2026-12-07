import { useId, useState, type FormEvent } from 'react';
import { Button, Dialog, Form, Input } from '@mozabes/ygg-ui';

export function Example() {
  const [open, setOpen] = useState(false);
  const [openings, setOpenings] = useState(0);
  const formId = useId();
  const save = (event: FormEvent) => {
    event.preventDefault();
    setOpen(false);
  };
  return (
    <>
      <Button onClick={() => { setOpenings(openings + 1); setOpen(true); }}>Edit team</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        label="Edit team"
        // The footer is outside the body, so the submit button names its form.
        footer={<Button variant="primary" type="submit" form={formId}>Save team</Button>}
      >
        {/* Children stay mounted while closed: a new key gives each opening a fresh form. */}
        <Form id={formId} key={openings} onSubmit={save}>
          <Input label="Name" defaultValue="Falcons" required />
        </Form>
      </Dialog>
    </>
  );
}
