#!/usr/bin/env node
/**
 * Interop check: can a real third-party DTCG consumer read our tokens?
 *
 * `validate-dtcg.ts` encodes the spec rules as we understand them, which is
 * exactly the kind of check that passes while the output is still unusable.
 * Style Dictionary is the canonical consumer, so building CSS through it proves
 * the files parse for the tools this export exists to serve.
 *
 * One collision is expected and benign: base and the theme both declare
 * $type: "color" on the `color` group, with identical values. Group-level
 * typing is what makes the nested tokens inherit correctly, so it stays.
 *
 * Run: yarn tokens:interop
 */
import StyleDictionary from 'style-dictionary';

const sd = new StyleDictionary({
  source: ['tokens/dtcg/base.tokens.json', 'tokens/dtcg/theme-dark.tokens.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'tokens/.interop/',
      files: [{ destination: 'verify.css', format: 'css/variables' }],
    },
  },
});

await sd.buildAllPlatforms();
console.log('Style Dictionary parsed the DTCG export -> tokens/.interop/verify.css');
