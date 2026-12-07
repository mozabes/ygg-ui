import {
  Button, CheckIcon, Code, Container, FeatureCard, Grid, GridIcon, Hero, Link, LinkIcon, ListIcon, SimpleTable,
  Stack, Stat, StatGroup, SuccessIcon, SunIcon, Text,
} from '@mozabes/ygg-ui';
import { check, guess } from 'virtual:agent-loop';
import { Bridge } from '../Bridge';
import { INSTALL, REPO } from '../content';
import { RESULTS } from '../evaluation';
import { Families } from '../Families';
import { Pair } from '../Pair';
import { Command, Page, Section } from '../ui';

export function Home() {
  return (
    <>
      <div className="opening">
        <Bridge />
        <Container size="large">
          <Hero
            className="bigHero"
            title={<>Built for <span className="people">people</span> <br />and <span className="agents">agents</span>.</>}
            lede="About 100 React components, nothing to install but React, and a command your coding agent uses to look things up and check its work."
            actions={
              <>
                <Button variant="primary" size="large" href="/components">Browse components</Button>
                <Button size="large" href="/agents">Set up your agent</Button>
                <Button size="large" variant="neutral" href={REPO}>GitHub</Button>
              </>
            }
          >
            <Command>{INSTALL}</Command>
          </Hero>
        </Container>
      </div>

      <Page>
        <Section title="From buttons to dashboards" lede="A sample from each of the five component families, running live.">
          <Families />
        </Section>

        <Section title="One component, two readers" lede="Point at a control to find its source, or at the source to find the control.">
          <Pair />
        </Section>

        <Section title="Your agent gets told when it guesses wrong" lede="This is real output. The code on the left is the kind a model writes from memory.">
          <Grid minColumnWidth="28rem" gap="large">
            <Code block language="tsx">{guess}</Code>
            <Code block className="output">{check}</Code>
          </Grid>
          <StatGroup divided minCellWidth="12rem">
            {RESULTS.slice(0, 3).map((r) => <Stat key={r.label} label={r.label} value={`${r.before} → ${r.after}`} />)}
          </StatGroup>
          <Text size="small" tone="muted">
            Before and after this tooling, three screens, one run each. The recipes were written knowing the tasks, so treat it as a sign, not a benchmark. <Link href="/agents#results">How it was measured</Link>
          </Text>
          <Command>npx ygg-ui init</Command>
          <Stack direction="row"><Button href="/agents">See the whole loop</Button></Stack>
        </Section>

        <Section title="What you can count on">
          <Grid minColumnWidth="19rem" gap="large">
            <FeatureCard className="tinted coral" label={<CheckIcon />} title="Only React">The built package imports React and nothing else. Styles are plain CSS in one file.</FeatureCard>
            <FeatureCard className="tinted amber" label={<GridIcon />} title="The platform first">Panels use <code>popover</code> and anchor positioning, modals use <code>&lt;dialog&gt;</code>, form controls are native.</FeatureCard>
            <FeatureCard className="tinted mint" label={<ListIcon />} title="Keyboard everywhere">Menus, tabs, trees, calendars and sliders follow the standard arrow, Home, End and typeahead patterns.</FeatureCard>
            <FeatureCard className="tinted sky" label={<LinkIcon />} title="Open APIs">Every component takes <code>className</code>, <code>style</code>, <code>ref</code> and the native props of its element.</FeatureCard>
            <FeatureCard className="tinted violet" label={<SunIcon />} title="Themes by token">Colors, fonts, spacing, corners and more are all variables. <Link href="/theming">Restyle a sample window.</Link></FeatureCard>
            <FeatureCard className="tinted coral" label={<SuccessIcon />} title="Stories are tests">Component stories run in a real browser, so the examples you read are checked.</FeatureCard>
          </Grid>
        </Section>

        <Section title="Written for both" lede="Each thing a person relies on has a counterpart an agent can use.">
          <SimpleTable caption="What each reader gets">
            <thead>
              <tr><th>Job</th><th>People get</th><th>Agents get</th></tr>
            </thead>
            <tbody>
              <tr><td>Find a component</td><td><Link href="/storybook/index.html">Storybook</Link></td><td><code>ygg-ui search</code></td></tr>
              <tr><td>Learn the rules</td><td>This site and the README</td><td><code>AGENTS.md</code>, installed with the package</td></tr>
              <tr><td>Stay consistent</td><td>Tokens and themes</td><td><code>ygg-ui check</code></td></tr>
              <tr><td>Learn an API</td><td>Storybook controls</td><td><code>ygg-ui docs</code>: props, types and an example</td></tr>
            </tbody>
          </SimpleTable>
        </Section>
      </Page>
    </>
  );
}
