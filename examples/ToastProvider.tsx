import { Button, ToastProvider, useToast } from '@mozabes/ygg-ui';

// Put ToastProvider once at the app root; call useToast() anywhere inside it.
function SaveButton() {
  const { toast } = useToast();
  return <Button variant="primary" onClick={() => toast({ title: 'Saved', variant: 'success' })}>Save</Button>;
}

export function Example() {
  return (
    <ToastProvider>
      <SaveButton />
    </ToastProvider>
  );
}
