// Nothing here should be reported. Each line is a false alarm the checker could make.
import { Button, Card, cssVar, Link, type LinkComponentProps } from '@mozabes/ygg-ui';

const SWATCHES = [{ name: 'Coral', color: '#ff5d73' }, { name: 'Red', color: 'red' }];
const item = (id: string) => ({ padding: 12, id });

export const RouterLink = ({ href, ...rest }: LinkComponentProps) => <a href={href} {...rest} />;

export function Good({ red, go }: { red: string; go: () => void }) {
  return (
    <Card className="flex-card red" style={{ color: 'var(--ygg-text-strong)', background: cssVar('panel-background-color'), width: 320, padding: 0 }}>
      <div onClick={(e) => e.stopPropagation()}>{SWATCHES.map((s) => s.name)}{red}{item('a').id}</div>
      <div role="group" aria-label="It's red">Don't report the word red.</div>
      <a href="https://example.com" target="_blank" rel="noreferrer">Out</a>
      <Link href="/team">Team</Link>
      <Button onClick={() => go()}>Go</Button>
    </Card>
  );
}
