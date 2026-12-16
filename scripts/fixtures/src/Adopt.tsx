import { Link } from 'react-router';
import { Button, Text } from '@mozabes/ygg-ui';
import s from './Adopt.module.css';

export const Adopt = ({ on }: { on: boolean }) => (
  <div>
    <section className={s.box}>
      <span className={s.name}>A long name</span>
      <span className={`${s.figure} ${on ? s.on : ''}`}>12</span>
      <span className={s.chip}>New</span>
      <div style={{ display: 'flex', gap: 'var(--ygg-spacing-small)' }}><Button>Go</Button></div>
      <Link to="/a" className={s.box}>A</Link>
      <div className={s.line}><Text>B</Text></div>
      <span className={s.small}>C</span>
      <div className={s.sunset} />
      {/* ygg-allow */}
      <span className={s.small}>Ours</span>
      <div className={s.overlay} />
    </section>
  </div>
);
