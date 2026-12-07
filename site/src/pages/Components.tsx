import { Button, Card, Container, Grid, Heading, Hero, Link, Stack } from '@mozabes/ygg-ui';
import { SECTIONS } from '../gallery';

export function Components() {
  return (
    <Container size="large">
      <main>
        <Hero
          className="pageHero"
          title="Every component"
          lede="All of them, live. Storybook has each variant and prop."
          actions={<Button href="/storybook/index.html">Open Storybook</Button>}
        >
          <Stack as="nav" direction="row" gap="medium" wrap aria-label="Families">
            {SECTIONS.map((s) => <Link key={s.id} href={`#${s.id}`} variant="muted">{s.title}</Link>)}
          </Stack>
        </Hero>
        {SECTIONS.map((s) => (
          <Stack as="section" key={s.id} id={s.id} gap="medium" className={`family ${s.hue ?? ''}`}>
            <Heading level={2}>{s.title}</Heading>
            <Grid minColumnWidth="20rem">
              {s.demos.map((d) => (
                <Card key={d.name} className={d.wide ? 'tile wide' : 'tile'}>
                  <Stack gap="medium">
                    <Heading level={3} size="small" tone="muted">{d.name}</Heading>
                    {d.render()}
                  </Stack>
                </Card>
              ))}
            </Grid>
          </Stack>
        ))}
      </main>
    </Container>
  );
}
