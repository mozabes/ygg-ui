import { useState } from 'react';
import { MultiSelect } from '@mozabes/ygg-ui';

const POSITIONS = [
  { value: 'gk', label: 'Goalkeeper' },
  { value: 'df', label: 'Defender' },
  { value: 'mf', label: 'Midfielder' },
  { value: 'fw', label: 'Forward' },
];

export function Example() {
  const [value, setValue] = useState(['df']);
  return <MultiSelect label="Positions" name="positions" options={POSITIONS} value={value} onChange={setValue} helpText="Pick every one they can play." />;
}
