import { Button, Card, Grid, Heading, Hero, Link, Section, Stack } from '@mozabes/ygg-ui';
import { SpectrumBar } from '../Brand';
import { SECTIONS } from '../gallery';
import { Page } from '../ui';

export function Components() {
  return (
    <Page>
      <Hero
        size="compact"
        marker={<SpectrumBar />}
        title="Every component"
        lede="All of them, live. Storybook has each variant and prop."
        actions={<Button href="/storybook/index.html">Open Storybook</Button>}
      >
        <Stack as="nav" direction="row" gap="medium" wrap aria-label="Families">
          {SECTIONS.map((s) => <Link key={s.id} href={`#${s.id}`} variant="muted">{s.title}</Link>)}
        </Stack>
      </Hero>
      {SECTIONS.map((s) => (
        <Section key={s.id} id={s.id} title={s.title} size="medium" hue={s.hue} rule>
          <Grid minColumnWidth="20rem">
            {s.demos.map((d) => (
              <Card key={d.name} data-span={d.wide ? 'full' : undefined}>
                <Stack gap="medium">
                  <Heading level={3} size="small" tone="muted">{d.name}</Heading>
                  {d.render()}
                </Stack>
              </Card>
            ))}
          </Grid>
        </Section>
      ))}
    </Page>
  );
}
