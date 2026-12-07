import { useState } from 'react';
import { Select } from '@mozabes/ygg-ui';

export function Example() {
  const [season, setSeason] = useState('spring');
  // A native select: pass <option> children with plain text, read the value from the event.
  return (
    <Select label="Season" value={season} onChange={(e) => setSeason(e.target.value)}>
      <option value="spring">Spring</option>
      <option value="fall">Fall</option>
    </Select>
  );
}
