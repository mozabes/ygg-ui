import { useState } from 'react';
import { Button, Drawer, Text } from '@mozabes/ygg-ui';

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Filters</Button>
      {/* placement: 'start' | 'end' | 'top' | 'bottom' */}
      <Drawer open={open} onClose={() => setOpen(false)} label="Filters" placement="bottom">
        <Text>A modal panel from an edge.</Text>
      </Drawer>
    </>
  );
}
