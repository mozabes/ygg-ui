# DTCG tokens

Generated. Do not edit — change `tokens/source/` and run `yarn tokens:build`.

These files express the ygg-ui token set in the
[W3C Design Tokens Community Group format](https://tr.designtokens.org/format/),
which Figma Variables, Tokens Studio and Style Dictionary all read. Publishing
it means design tools consume the same values the CSS build does, instead of a
bespoke export per tool — the `gen-tailwind.ts` the roadmap proposes becomes one
consumer of this file rather than a second source of truth.

## Layout

| File | Contents |
|---|---|
| `base.tokens.json` | Theme-independent: primitive palette, spacing, type, motion, layering |
| `theme-<name>.tokens.json` | One theme's semantic roles, surfaces, text and tints |

**Themes are alternatives, not additive.** Load `base` plus exactly one theme.
Loading two together collides on every semantic role.

## Verification

Two checks, because they catch different things:

- `yarn tokens:validate` — encodes the spec rules directly. Fast, runs in the
  build.
- `yarn tokens:interop` — builds CSS through Style Dictionary v4. A hand-written
  validator can pass while the output is still unusable by real tools; this
  proves it parses for the consumers the export exists to serve.

Style Dictionary reports one collision when merging `base` with a theme: both
declare `$type: "color"` on the `color` group. The values are identical, and
group-level typing is what makes the nested tokens inherit their type, so it
stays.

## Conversions applied

The authoring format and the interchange format disagree in three places, so the
generator converts rather than compromising the source:

- **Colours become hex.** The palette is authored as `hsl()` because that reads
  better in source, but DTCG colours must be hex.
- **`color-mix()` is resolved.** Omarchy themes use it for hover surfaces; a
  DTCG colour must be a literal, so the mix is interpolated at build time.
- **Dimensions and durations become `{ value, unit }`**, not CSS strings.

One value cannot be represented: `letterSpacing.normal` is the CSS keyword
`normal`, which is not a dimension. The generator reports it rather than
dropping it silently.

## Metadata placement

There is no file-level `$description`. Style Dictionary walks any root-level `$`
key as a token and reports a collision when two files are loaded together, so
`colorScheme` rides `color.body` — the token group it actually describes — under
`$extensions`.
