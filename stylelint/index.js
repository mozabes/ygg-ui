// Shareable stylelint config for apps built on ygg-ui. Scope it to component CSS (the app's
// theme stylesheet legitimately sets raw values):
//
//   // stylelint.config.js
//   export default { overrides: [{ files: ['**/*.module.css'], extends: ['@mozabes/ygg-ui/stylelint'] }] };
//
// It keeps app CSS on the ygg-ui scale: spacing, font sizes and radii come from --ygg-* tokens,
// colours from the chrome groups / tints. Layout sizes (width, height, grid tracks) are free.
// Uses only stylelint's built-in rules, so the app needs nothing beyond `stylelint` itself.

const literalLength = '/(^|[\\s(,])-?\\d*\\.?\\d+(px|rem|em)\\b/';
const scaleMessage = (what, tokens) =>
  `Use ygg-ui ${what} tokens (${tokens}) instead of a literal. See ygg-ui/COMPONENTS.md, "Styling".`;

export default {
  rules: {
    'color-no-hex': [true, { message: 'Use a --ygg-* colour token (text, surface, panel, tint, role ramp) instead of a hex colour.' }],
    'color-named': ['never', { message: 'Use a --ygg-* colour token instead of a named colour.' }],
    'function-disallowed-list': [
      ['rgb', 'rgba', 'hsl', 'hsla', 'oklch', 'oklab', 'lab', 'lch', 'hwb'],
      { message: 'Use a --ygg-* colour token (or color-mix() over tokens) instead of a colour function.' },
    ],
    'declaration-property-value-disallowed-list': [
      {
        '/^(margin|padding|gap|row-gap|column-gap|grid-gap|inset|top|right|bottom|left|scroll-margin|scroll-padding)/': [literalLength],
        '/^font-size$/': [literalLength],
        '/^font-weight$/': ['/^\\d+$/'],
        '/radius$/': [literalLength],
      },
      {
        message: (property) =>
          /radius/.test(property)
            ? scaleMessage('radius', '--ygg-border-radius-*')
            : property === 'font-size'
              ? scaleMessage('type', '--ygg-font-size-*')
              : property === 'font-weight'
                ? scaleMessage('weight', '--ygg-font-weight-*')
                : scaleMessage('spacing', '--ygg-spacing-*'),
      },
    ],
  },
};
