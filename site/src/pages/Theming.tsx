import { Hero, Section } from '@mozabes/ygg-ui';
import { SpectrumBar } from '../Brand';
import { Guide } from '../theming/Guide';
import { Studio } from '../theming/Studio';
import { Page } from '../ui';

export function Theming() {
  return (
    <Page>
      <Hero
        size="compact"
        marker={<SpectrumBar />}
        title="Make it yours"
        lede="Colors, fonts, type size, spacing, corners, borders, shadows: all of it is configurable. Try it on the window below, then copy the CSS."
      />
      <Studio />
      <Section id="guide" title="How styling works" lede="Seven levels, from one class to a single instance. Use as few as you need.">
        <Guide />
      </Section>
    </Page>
  );
}
