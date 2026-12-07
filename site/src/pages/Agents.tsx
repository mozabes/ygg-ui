import { Button, Callout, Card, Code, Details, Grid, Heading, Hero, Row, RowList, SimpleTable, Stack, Text } from '@mozabes/ygg-ui';
import { check, docs, recipes, search } from 'virtual:agent-loop';
import agentsMd from '../../../AGENTS.md?raw';
import { INSTALL } from '../content';
import { CAVEATS, GAPS, RESULTS } from '../evaluation';
import { BASE } from '../router';
import { Page, Section } from '../ui';

const STEPS = [
  { hue: 'coral', title: '1. Find it', what: 'Ask by what it’s building, not by a name it would have to know.', command: 'ygg-ui search delete confirmation', output: search },
  { hue: 'amber', title: '2. Read it', what: 'Props, defaults and an example the build has compiled.', command: 'ygg-ui docs AlertDialog', output: docs },
  { hue: 'mint', title: '3. Start from a screen', what: 'Whole pages with the providers, validation and empty states in place.', command: 'ygg-ui recipe', output: recipes },
  { hue: 'sky', title: '4. Get checked', what: 'A guess that type-checks can still be wrong. Each message names the fix.', command: 'ygg-ui check', output: check },
];

const SHIPS = [
  { file: 'ygg-ui', hue: 'coral', what: 'The command above. It runs from node_modules and needs nothing else.' },
  { file: 'AGENTS.md', hue: 'amber', what: 'Setup, conventions, styling rules and common mistakes.' },
  { file: 'COMPONENTS.md', hue: 'mint', what: 'One line per component, plus “about to build this? use that”.' },
  { file: 'types', hue: 'sky', what: 'Typed props and token names, so the compiler catches the rest.' },
  { file: 'llms.txt', hue: 'violet', what: 'The same references at a URL, without installing anything.' },
];

export function Agents() {
  return (
    <Page>
      <Hero
        className="pageHero"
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
          <Card key={s.title} className={`loop ${s.hue}`}>
            <Stack gap="small">
              <Heading level={2} size="large">{s.title}</Heading>
              <Text tone="muted">{s.what}</Text>
              <Code block language="sh">{`npx ${s.command}`}</Code>
              <Code block className="output">{s.output}</Code>
            </Stack>
          </Card>
        ))}
      </Grid>

      <div id="results">
        <Section title="Does it help?" lede="Fresh agents built a roster, a settings page and a dashboard, with the package before this tooling and after it.">
          <Grid minColumnWidth="28rem" gap="large">
            <div className="scrollX">
              <SimpleTable caption="Totals for the three screens">
                <thead><tr><th>Measure</th><th data-align="end">Before</th><th data-align="end">After</th></tr></thead>
                <tbody>
                  {RESULTS.map((r) => <tr key={r.label}><td>{r.label}</td><td data-align="end">{r.before}</td><td data-align="end">{r.after}</td></tr>)}
                </tbody>
              </SimpleTable>
            </div>
            <Callout title="A sign, not a benchmark">
              <ul className="plainList">{CAVEATS.map((c) => <li key={c}>{c}</li>)}</ul>
            </Callout>
          </Grid>
        </Section>
      </div>

      <Section title="Set it up" lede="init adds these steps to your project’s AGENTS.md or CLAUDE.md, so you don’t have to explain them.">
        <Grid minColumnWidth="28rem" gap="large">
          <Stack gap="medium">
            <Code block copyable language="sh">{`${INSTALL}\nnpx ygg-ui init`}</Code>
            <Callout title="Close but not enough?">Add the prop to ygg-ui. Don’t fork it inside the app.</Callout>
          </Stack>
          <RowList>
            {SHIPS.map((f) => (
              <Row key={f.file} padded={false} align="start" start={<span className={`chip fill-${f.hue}`} aria-hidden="true" />}>
                <Stack gap="2xSmall" className="fileRow">
                  <Text weight="semibold" mono>{f.file}</Text>
                  <Text size="small" tone="muted">{f.what}</Text>
                </Stack>
              </Row>
            ))}
          </RowList>
        </Grid>
        <Details summary="What isn’t there yet">
          <ul className="plainList">{GAPS.map((g) => <li key={g}>{g}</li>)}</ul>
        </Details>
        <Details summary="Read AGENTS.md as it ships">
          <Code block copyable language="markdown" className="longDoc">{agentsMd}</Code>
        </Details>
      </Section>
    </Page>
  );
}
