import { accentVars, Button } from '@mozabes/ygg-ui';

// Takes any CSS colour. On <html>, set each property (Object.assign ignores custom properties).
export function applyAccent(colour: string) {
  for (const [name, value] of Object.entries(accentVars(colour))) document.documentElement.style.setProperty(name, String(value));
}

// On part of a page, spread it into `style` and add `ygg-accent`.
export function Example() {
  return (
    <section className="ygg-accent" style={accentVars('#e0218a')}>
      <Button variant="primary" onClick={() => applyAccent('#1a7e49')}>Use green everywhere</Button>
    </section>
  );
}
