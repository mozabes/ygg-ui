// Storybook's own chrome and docs pages, in the library's default (Bifrost) colours. Storybook needs
// literal values here, so they are read from the dark theme source rather than from CSS variables.
import { create } from 'storybook/theming';
import { charcoal, sky } from '../tokens/source/themes/bifrost';

export const yggStorybookTheme = create({
  base: 'dark',
  brandTitle: 'ygg-ui',
  brandUrl: '../',
  brandTarget: '_self',
  fontBase: "'Geist', system-ui, sans-serif",
  fontCode: "'Geist Mono', ui-monospace, monospace",
  colorPrimary: sky['400'],
  colorSecondary: sky['600'],
  appBg: charcoal['900'],
  appContentBg: charcoal['950'],
  appPreviewBg: charcoal['950'],
  appBorderColor: charcoal['700'],
  appBorderRadius: 10,
  barBg: charcoal['900'],
  barTextColor: charcoal['300'],
  barSelectedColor: sky['400'],
  barHoverColor: sky['400'],
  textColor: charcoal['100'],
  textMutedColor: charcoal['300'],
  inputBg: charcoal['950'],
  inputBorder: charcoal['600'],
  inputTextColor: charcoal['50'],
  inputBorderRadius: 8,
});
