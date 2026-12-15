import { Button } from '@mozabes/ygg-ui';
export function A() {
  return (
    <div className="flex p-4 bg-red-500" style={{ padding: 13, color: 'red', marginTop: '7px', fontSize: 11, gap: '3px' }}>
      <div onClick={() => {}}>click me</div>
      <span role="button" tabIndex={0}>fake</span>
      <div style={{ background: 'var(--ygg-surface-raisd-color)' }} />
      <div style={{ color: '#ff0000' }} />
      <img src="x.png" />
      <button>raw</button>
      <a href="/route">r</a>
      <a href={`/team/${1}`}>dyn</a>
      <a href={"/x"}>expr</a>
      <div role="dialog">fake modal</div>
      <ul><li>list</li></ul>
      <Button style={{ backgroundColor: 'rebeccapurple' }}>x</Button>
      <div style={{
        display: 'flex', gap: 8 }} />
    </div>
  );
}
const styles = { color: '#123456' };
export const B = () => <div style={styles} />;
