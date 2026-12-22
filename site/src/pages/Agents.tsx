import {
  Button, Callout, Card, Code, Details, Grid, Heading, Hero, Link, List, Row, RowList, Section, SimpleTable, Stack,
  Swatch, Text,
} from '@mozabes/ygg-ui';
import { check, docs, recipes, search } from 'virtual:agent-loop';
import agentsMd from '../../../AGENTS.md?raw';
import { SpectrumBar } from '../Brand';
import { INSTALL, type Hue } from '../content';
import { CAVEATS, GAPS, RESULTS } from '../evaluation';
import { BASE } from '../router';
import { Page } from '../ui';

const STEPS: { hue: Hue; title: string; what: string; command: string; output: string }[] = [
  { hue: 'coral', title: '1. Find it', what: 'Ask by what it’s building, not by a name it would have to know.', command: 'ygg-ui search delete confirmation', output: search },
  { hue: 'amber', title: '2. Read it', what: 'Props, defaults and an example the build has compiled.', command: 'ygg-ui docs AlertDialog', output: docs },
  { hue: 'mint', title: '3. Start from a screen', what: 'Whole pages with the providers, validation and empty states in place.', command: 'ygg-ui recipe', output: recipes },
  { hue: 'sky', title: '4. Get checked', what: 'A guess that type-checks can still be wrong. Each message names the fix.', command: 'ygg-ui check', output: check },
];

const SHIPS: { file: string; hue: Hue; what: string }[] = [
  { file: 'ygg-ui', hue: 'coral', what: 'The command above. It runs from node_modules and needs nothing else.' },
  { file: 'AGENTS.md', hue: 'amber', what: 'Setup, conventions, styling rules and common mistakes.' },
  { file: 'COMPONENTS.md', hue: 'mint', what: 'One line per component, plus “about to build this? use that”.' },
  { file: 'LAYOUT.md', hue: 'mint', what: 'Which layout piece to use, and what each does on a narrow screen.' },
  { file: 'types', hue: 'sky', what: 'Typed props and token names, so the compiler catches the rest.' },
  { file: 'llms.txt', hue: 'violet', what: 'The same references at a URL, without installing anything.' },
];

export function Agents() {
  return (
    <Page>
      <Hero
        size="compact"
        marker={<SpectrumBar />}
        title="Your agent looks it up, then gets checked"
        lede="Agents invent buttons when they can’t tell one exists, and guess props when they can’t read them. The package ships the answers."
        actions={
          <>
            <Button variant="primary" href={`${BASE}/llms-full.txt`} target="_self">Read llms-full.txt</Button>
            <Button href={`${BASE}/llms.txt`} target="_self">llms.txt</Button>
          </>
        }
      />
      <Grid minColumnWidth="28rem" gap="large">
        {STEPS.map((s) => (
          <Card key={s.title} variant="accent" hue={s.hue}>
            <Stack gap="small">
              <Heading level={2} size="large">{s.title}</Heading>
              <Text tone="muted">{s.what}</Text>
              <Code block language="sh">{`npx ${s.command}`}</Code>
              <Code block wrap maxHeight="20rem">{s.output}</Code>
            </Stack>
          </Card>
        ))}
      </Grid>

      <Section id="results" title="Does it help?" lede="18 fresh agents built three screens no recipe covers: a match report form, a message inbox and a billing page. Half had the package from before this tooling. It led to less code, not faster work.">
        <Grid minColumnWidth="28rem" gap="large">
          <SimpleTable caption="Average for one screen">
            <thead><tr><th>Measure</th><th data-align="end">Before</th><th data-align="end">After</th></tr></thead>
            <tbody>
              {RESULTS.map((r) => <tr key={r.label}><td>{r.label}</td><td data-align="end">{r.before}</td><td data-align="end">{r.after}</td></tr>)}
            </tbody>
          </SimpleTable>
          <Callout title="A sign, not a benchmark">
            <List items={CAVEATS} />
          </Callout>
        </Grid>
      </Section>

      <Section id="parts" title="Parts it can name" lede="Tabs, Dialog, AlertDialog, Drawer and Select label their parts with data-slot, so an agent can look one up instead of guessing at the DOM.">
        <Stack gap="medium">
          <Code block copyable>{`[data-slot='dialog-title'] {\n  font-size: var(--ygg-font-size-large);\n}`}</Code>
          <Text tone="muted">
            <Code>ygg-ui docs Dialog</Code> lists a component’s parts. The idea is borrowed from{' '}
            <Link href="https://ui-sdk.dev">UI SDK</Link>; ygg-ui doesn’t depend on it.
          </Text>
        </Stack>
      </Section>

      <Section title="Set it up" lede="init adds these steps to your project’s AGENTS.md or CLAUDE.md, so you don’t have to explain them.">
        <Grid minColumnWidth="28rem" gap="large">
          <Stack gap="medium">
            <Code block copyable language="sh">{`${INSTALL}\nnpx ygg-ui init`}</Code>
            <Callout title="Close but not enough?">Add the prop to ygg-ui. Don’t fork it inside the app.</Callout>
          </Stack>
          <RowList>
            {SHIPS.map((f) => (
              <Row key={f.file} padded={false} align="start" start={<Swatch hue={f.hue} style={{ marginBlockStart: 'var(--ygg-spacing-small)' }} />}>
                <Stack gap="2xSmall" style={{ paddingBlock: 'var(--ygg-spacing-x-small)' }}>
                  <Text weight="semibold" mono>{f.file}</Text>
                  <Text size="small" tone="muted">{f.what}</Text>
                </Stack>
              </Row>
            ))}
          </RowList>
        </Grid>
        <Details summary="What isn’t there yet">
          <List items={GAPS} />
        </Details>
        <Details summary="Read AGENTS.md as it ships">
          <Code block copyable language="markdown" maxHeight="32rem">{agentsMd}</Code>
        </Details>
      </Section>
    </Page>
  );
}
