import { Hero } from '@mozabes/ygg-ui';
import { Guide } from '../theming/Guide';
import { Studio } from '../theming/Studio';
import { Page, Section } from '../ui';

export function Theming() {
  return (
    <Page>
      <Hero
        className="pageHero"
        title="Make it yours"
        lede="Colors, fonts, type size, spacing, corners, borders, shadows: all of it is configurable. Try it on the window below, then copy the CSS."
      />
      <Studio />
      <div id="guide">
        <Section title="How styling works" lede="Seven levels, from one class to a single instance. Use as few as you need.">
          <Guide />
        </Section>
      </div>
    </Page>
  );
}
