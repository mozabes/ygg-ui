import { useState } from 'react';
import { Button, Stack, useRovingFocus } from '@mozabes/ygg-ui';

const FACES = ['Happy', 'Calm', 'Tired'];

/** One Tab stop for the group; the arrow keys move inside it. */
export function Example() {
  const [mood, setMood] = useState(FACES[0]);
  const onKeyDown = useRovingFocus({ itemSelector: '[role="radio"]', orientation: 'horizontal', rovingTabIndex: true });
  return (
    <Stack direction="row" gap="small" role="radiogroup" aria-label="Mood" onKeyDown={onKeyDown}>
      {FACES.map((face) => (
        <Button key={face} role="radio" aria-checked={face === mood} tabIndex={face === mood ? 0 : -1} onFocus={() => setMood(face)} onClick={() => setMood(face)}>
          {face}
        </Button>
      ))}
    </Stack>
  );
}
