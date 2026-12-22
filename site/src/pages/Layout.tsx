import { Hero, Section, Stack } from '@mozabes/ygg-ui';
import layoutMd from '../../../LAYOUT.md?raw';
import { SpectrumBar } from '../Brand';
import { Markdown } from '../layout/Markdown';
import { ShapeFrame } from '../layout/ShapeFrame';
import { SHAPES } from '../layout/shapes';
import { Page } from '../ui';

const SECTIONS = layoutMd.split('\n## ').slice(1).map((s) => {
  const end = s.indexOf('\n');
  return { title: s.slice(0, end), body: s.slice(end) };
});

export function Layout() {
  return (
    <Page>
      <Hero
        size="compact"
        marker={<SpectrumBar />}
        title="Lay it out without a stylesheet"
        lede="Which piece to use, what each one does on a phone, and whole pages to copy."
      />
      {SECTIONS.map(({ title, body }) =>
        title === 'Page shapes' ? (
          <Section key={title} title={title} lede="Change the width to see what each does on a phone.">
            <Stack gap="3xLarge">
              {SHAPES.map((s) => <ShapeFrame key={s.name} name={s.name} what={s.what} code={s.code} />)}
            </Stack>
          </Section>
        ) : (
          <Section key={title} title={title}><Markdown title={title}>{body}</Markdown></Section>
        ),
      )}
    </Page>
  );
}
