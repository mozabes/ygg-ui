import { Code, Heading, ScrollArea, SearchInput, Select, SimpleTable, Stack, Text } from '@mozabes/ygg-ui';
import { useMemo, useState, type ReactNode } from 'react';
import { tokenNames } from '../../../src/tokens';

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack as="article" gap="small" className="step">
      <Heading level={3} size="xLarge">{title}</Heading>
      {children}
    </Stack>
  );
}

const FAMILIES = [
  ['Color ramps', '--ygg-color-{primary,success,warning,danger,info,neutral}-{50…950}', 'Eleven steps per role'],
  ['Filled controls', '--ygg-fill-<role>{,-hover,-active,-label}', 'Buttons, checks, pressed toggles'],
  ['Status tints', '--ygg-tint-<role>-{background,foreground,border}', 'Alerts, tags, toasts'],
  ['Categories', '--ygg-spectrum-{coral,amber,mint,sky,violet}', 'Chart series, calendars'],
  ['Solid hues', '--ygg-solid-{coral,amber,mint,sky,violet,label}', 'Bright fills under dark text'],
  ['Surfaces', '--ygg-{body,panel,surface,input}-*', 'Page, cards, fields'],
  ['Text', '--ygg-text-{strong,muted,faint,accent}', 'Headings, help text, links'],
  ['Type', '--ygg-font-*, --ygg-font-size-*, --ygg-line-height-*', 'Families, scale, weights'],
  ['Space', '--ygg-spacing-{3x-small…4x-large}', 'Gaps and padding'],
  ['Shape', '--ygg-border-radius-*, --ygg-shadow-*', 'Corners and depth'],
  ['Controls', '--ygg-input-{height,font-size,spacing,border-radius}-*', 'Every field and button size'],
  ['Motion and layers', '--ygg-transition-*, --ygg-z-index-*', 'Speed and stacking'],
];

const COMPONENT_TOKENS = [
  ['--ygg-body-background', 'Any background: a color, gradient or image'],
  ['--ygg-font-display', 'Heading, Hero and FeatureCard titles'],
  ['--ygg-button-<role>-{background,background-hover,background-active,color,shadow}', 'One button role on its own'],
  ['--ygg-button-font-weight, --ygg-button-border-radius', 'All buttons'],
  ['--ygg-card-{background,shadow,body-padding,border-color,border-width,border-radius}', 'Cards'],
  ['--ygg-density', 'Height of controls and table rows: 0.85 is dense, 1.15 roomy'],
  ['--ygg-tabs-{active-color,pill-background,pill-active-background,pill-active-shadow}', 'Tabs'],
  ['--ygg-nav-{background,active-color,indicator}', 'TabBar and NavRail'],
  ['--ygg-code-{background,color,border,keyword,string,…}', 'Code blocks and syntax colors'],
  ['--ygg-container-max, --ygg-container-gutter', 'Page width and side padding'],
];

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <SimpleTable>
      <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r[0] + r[1]}>{r.map((c, i) => <td key={i}>{c.startsWith('--') ? <Code>{c}</Code> : c}</td>)}</tr>)}</tbody>
    </SimpleTable>
  );
}

function TokenSearch() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('spacing');
  const prefixes = useMemo(() => ['all', ...new Set(tokenNames.map((n) => n.split('-')[0]))], []);
  const found = tokenNames.filter((n) => (query ? n.includes(query.toLowerCase().replace(/^--ygg-/, '')) : group === 'all' || n.startsWith(`${group}-`)));
  const styles = typeof document === 'undefined' ? null : getComputedStyle(document.documentElement);
  return (
    <Stack gap="small">
      <Stack direction="row" gap="medium" wrap align="end">
        <SearchInput label={`Search all ${tokenNames.length} tokens`} value={query} onChange={(e) => setQuery(e.target.value)} />
        <Select label="Family" value={group} onChange={(e) => setGroup(e.target.value)} disabled={query !== ''}>
          {prefixes.map((p) => <option key={p}>{p}</option>)}
        </Select>
      </Stack>
      <ScrollArea height="22rem" direction="both" aria-label="Tokens">
        <SimpleTable density="compact">
          <thead><tr><th>Token</th><th>Value on this page</th></tr></thead>
          <tbody>
            {found.map((n) => (
              <tr key={n}><td><Code>{`--ygg-${n}`}</Code></td><td>{styles?.getPropertyValue(`--ygg-${n}`)}</td></tr>
            ))}
          </tbody>
        </SimpleTable>
      </ScrollArea>
      {found.length === 0 && <Text tone="muted">No token has that in its name.</Text>}
    </Stack>
  );
}

export function Guide() {
  return (
    <Stack gap="2xLarge">
      <Step title="1. Import the styles, then pick a theme">
        <Text>Dark is the default. A class switches theme for the page or for any part of it. With no class, the page follows the system’s light or dark setting.</Text>
        <Code block copyable language="ts">{`import '@mozabes/ygg-ui/styles';

document.documentElement.classList.add('ygg-theme-light');
// also: ygg-theme-dark, ygg-theme-omarchy-tokyo-night, ygg-theme-omarchy-current`}</Code>
      </Step>

      <Step title="2. Describe your theme, or override tokens">
        <Text><Code>defineTheme()</Code> takes a few choices and writes the light and dark theme from them. Button labels, hovers, tints, links and focused borders stay readable on the accent you pick.</Text>
        <Code block copyable language="tsx">{`import { defineTheme, ThemeStyle } from '@mozabes/ygg-ui';

const theme = defineTheme({
  accent: '#0f9d76',
  radius: '0.75rem',
  font: '"Inter", sans-serif',
  density: 0.9,
  light: { background: '#f6f5f1' },
});

<ThemeStyle theme={theme} /> // once, at the root`}</Code>
        <Text>For full control, use a stylesheet. Components only read <Code>--ygg-*</Code> variables, so redefining them restyles everything that uses them.</Text>
        <Code block copyable language="css">{`/* theme.css, imported after the library's styles */
:root {
  --ygg-font-sans: 'Nunito', system-ui, sans-serif;
  --ygg-border-radius-medium: 14px;
  --ygg-spacing-medium: 1.25rem;
  --ygg-body-background-color: #fff0f7;
  --ygg-text-accent: #7a1fd0;
}`}</Code>
        <Table head={['Family', 'Tokens', 'What they style']} rows={FAMILIES} />
      </Step>

      <Step title="3. Recolor a whole role">
        <Text><Code>accentVars()</Code> builds a ramp from a color you give it, for primary or a status role, with readable labels, tints and links. Add the <Code>ygg-accent</Code> class when you apply it to part of a page, so the tints follow.</Text>
        <Code block copyable language="tsx">{`import { accentVars } from '@mozabes/ygg-ui';

const page = document.documentElement.style;
for (const [name, value] of Object.entries(accentVars('#e0218a'))) page.setProperty(name, value);

<section className="ygg-accent" style={accentVars('#7be0a0', 'success')}>…</section>`}</Code>
        <Text>Filled controls use a lighter or darker step of the ramp, depending on the theme. For your exact color on buttons, set the fill too:</Text>
        <Code block copyable language="css">{`:root {
  --ygg-fill-primary: #e0218a;
  --ygg-fill-primary-label: #ffffff;
}`}</Code>
      </Step>

      <Step title="4. Style one kind of component">
        <Text>These optional tokens change one family of components and fall back to the shared ones when unset.</Text>
        <Table head={['Token', 'Changes']} rows={COMPONENT_TOKENS} />
      </Step>

      <Step title="5. Style one instance">
        <Text>Every component takes <Code>className</Code> and <Code>style</Code>. The library’s CSS sits in cascade layers, so your ordinary rules win without <Code>!important</Code>.</Text>
        <Code block copyable language="tsx">{`<Button className={styles.buy} style={{ '--ygg-button-border-radius': '999px' }}>Buy</Button>

/* Buy.module.css */
.buy { text-transform: uppercase; letter-spacing: var(--ygg-letter-spacing-loose); }`}</Code>
      </Step>

      <Step title="6. Use tokens in your own code">
        <Code block copyable language="tsx">{`import { cssVar, readToken } from '@mozabes/ygg-ui/tokens';

<div style={{ padding: cssVar('spacing-medium') }} />;
context.fillStyle = readToken('color-primary-500'); // for canvas`}</Code>
        <TokenSearch />
      </Step>

      <Step title="7. Ship less CSS, and keep it consistent">
        <Text>Import the base once and then only the components you render. The shared stylelint config rejects raw colors and sizes in app CSS.</Text>
        <Code block copyable language="ts">{`import '@mozabes/ygg-ui/css/base.css';
import '@mozabes/ygg-ui/css/button.css';

// .stylelintrc.json: { "extends": ["@mozabes/ygg-ui/stylelint"] }`}</Code>
      </Step>
    </Stack>
  );
}
