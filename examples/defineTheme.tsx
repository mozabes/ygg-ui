import { Button, Card, defineTheme, ThemeStyle } from '@mozabes/ygg-ui';

// One object, both modes. Text on the accent, hovers, tints and focused borders are worked out from it.
const theme = defineTheme({
  accent: '#0f9d76',
  radius: '0.75rem',
  font: '"Inter", system-ui, sans-serif',
  light: { background: '#f6f5f1', panel: '#ffffff' },
  dark: { background: '#101413', panel: '#181e1c' },
});

/** Put `ThemeStyle` once, at the app root. `theme.css` is the same thing as text, for a build step. */
export function Example() {
  return (
    <>
      <ThemeStyle theme={theme} />
      <Card header="Branded">
        <Button variant="primary">Save</Button>
      </Card>
    </>
  );
}
