import { useState } from 'react';
import { Button, Stack, usePopover } from '@mozabes/ygg-ui';

/** A control ygg-ui doesn't have, with the panel behaviour of the ones it does. */
export function Example() {
  const [size, setSize] = useState('3 × 3');
  const { triggerProps, panelProps, setOpen } = usePopover({ placement: 'bottom-start' });
  return (
    <>
      <Button {...triggerProps} aria-haspopup="dialog">Table size: {size}</Button>
      <div {...panelProps} role="dialog" aria-label="Table size">
        <Stack direction="row" gap="small" padding="medium">
          {['2 × 2', '3 × 3', '4 × 4'].map((option) => (
            <Button key={option} onClick={() => { setSize(option); setOpen(false); }}>{option}</Button>
          ))}
        </Stack>
      </div>
    </>
  );
}
