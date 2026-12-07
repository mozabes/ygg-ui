import { formatDate } from '@mozabes/ygg-ui';

export function Example() {
  // Takes a YYYY-MM-DD string. Options replace the default `{ dateStyle: 'medium' }`, they don't merge.
  return <>{formatDate('2026-05-09', 'en-US', { month: 'short', day: 'numeric' })}</>;
}
