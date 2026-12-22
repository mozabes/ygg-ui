# Spec: layout primitives for ygg-ui

Status: **built** (2026-12-06), **widened** (2026-12-22). First round: `lines` on `Text`/`Heading` with
`min-width: 0` (no separate `truncate` prop), `Row` + `RowList`, `StatGroup` (one `divided` flag, not three
variants), `Progress` `layout="inline"` + `valueLabel`/`labelWidth`/`valueWidth`, and stylelint warnings for
hand-written `grid-template-columns` / ellipsis / line-clamp. Second round, after comparing with Every Layout,
Mantine, Chakra, Radix Themes and Braid: `Center`, `Cover`, `Switcher`, `Reel`, `Masonry`, `Bleed`, `Show`,
`GridItem` and `Grid collapse`, plus `LAYOUT.md`. Still left out: `Split` (`Stack` or `Row`), `Spacer` (use
`gap`), `Box` with style props and utility classes (tokens in a stylesheet do that), a `Sticky` (one line of
CSS). The original proposal follows. Origin: Huddle audit. `Stack` (flex) and `Grid` (columns / minColumnWidth)
already exist and are used heavily (77 and 0 JSX uses in Huddle). Huddle still wrote **99
`display: flex|grid` declarations** in 26 module CSS files, about 220 `className` uses, and 183
bare `div`/`span` wrappers. Reading them, almost all fall into five repeating shapes that the
library has no name for. This spec covers only those; it deliberately does **not** add a generic
12-column layout system or utility classes.

## Evidence (counts from `apps/web/src/**/*.module.css`)

| Hand-written pattern | Count | Examples |
|---|---|---|
| Leading / body / trailing row, `grid-template-columns: auto 1fr auto`, `3rem 1fr auto`, `4.5rem 1fr auto` | ~10 | game list rows, roster rows, member rows, timeline events |
| `justify-content: space-between` | 13 | card headers, toolbars |
| `min-width: 0` (flex/grid children that must shrink) | 20 | every row with a long title |
| `text-overflow: ellipsis` single-line truncation | 11 | names, venues, tab labels |
| Equal-cell strip with dividers, `repeat(2..4, 1fr)` | 7 | W/D/L/goals record, games/quarters/goals tiles |
| Label / bar / value rows, `4.5rem 1fr 3.6rem` | 2 | position-minutes bars |
| Centered single column, `min(26rem, 100%)` | 1 | sign-in |

## 1. `Row` — leading / body / trailing

The most valuable one. A media object: optional `start` and `end` slots around a body that is
allowed to shrink and truncate. Replaces the `3rem 1fr auto` grids, and removes the repeated
`min-width: 0` and ellipsis boilerplate.

```tsx
<Row start={<Avatar .../>} end={<Tag>W 5–1</Tag>} gap="small" align="center" href={`/games/${id}`}>
  <Text weight="bold" truncate>vs Blue Sharks</Text>
  <Text tone="muted" size="small" truncate>Sat, Nov 14 · Riverside Park</Text>
</Row>
```

- Props: `start`, `end`, `gap` (spacing scale, default `small`), `align` (`start|center|end`,
  default `center`), `as`, `href`/`onClick` (renders a link or button with the Card-interactive
  focus and hover treatment and keyboard support), `divider` (bottom hairline, for lists),
  `startWidth` (optional fixed track so a column of rows aligns, e.g. `3rem`).
- The body is a column `Stack` with `gap="3xSmall"` and `min-width: 0`.
- Implementation: CSS grid `auto minmax(0,1fr) auto` (or `startWidth minmax(0,1fr) auto`); slots
  omitted collapse their track.
- Pairs with a `RowList` (`<ul>` with no bullets, `divider` on every row but the last) so lists get
  correct `ul/li` semantics for free. Huddle has 9 hand-written `<ul>`.

## 2. `Text truncate` (not a new component)

Add `truncate` (one line, ellipsis) and `lines={n}` (line-clamp) to `Text` and `Heading`. Both need
`min-width: 0` on the element, which should be built in. Removes 11 ellipsis rules, two
`line-clamp`s and most of the `min-width: 0` repeats. Doc note: the *parent* must be a flex/grid item
that can shrink; `Row` and `Stack` already are.

## 3. `Split` — space-between header

`Stack direction="row" justify="between" align="center"` already does this but is verbose and is
not wrap-safe. Add a thin alias with the right defaults and a wrap fallback so a title and an action
button stack on very narrow widths instead of squeezing:

```tsx
<Split start={<Heading level={3}>Season stats</Heading>} end={<Picker .../>} />
```

- Props: `start`, `end`, `gap`, `align` (default `center`), `wrapBelow` (container width, default
  `20rem`, via container query so it works inside a narrow card, not just a narrow viewport).
- This is `PageHeader`'s inner layout without the page semantics; check whether `PageHeader` should
  reuse it.

## 4. `StatStrip` — equal cells with dividers

Huddle hand-built a W/D/L/goals strip and a games/quarters/goals tile row. `Stat` exists for one
figure; there is no group.

```tsx
<StatStrip variant="filled|tiles|plain" columns={4}>
  <Stat label="Won" value={5} />
  <Stat label="Drew" value={2} />
  <Stat label="Lost" value={2} />
  <Stat label="Goals" value="31–22" />
</StatStrip>
```

- Equal columns (`repeat(n, minmax(0,1fr))`, default = child count), dividers between cells for
  `filled`, gap and tinted cells for `tiles`.
- Tokens: `--ygg-stat-strip-background`, `-color`, `-divider-color`, `-radius`, `-border`.
- Wraps to two rows below a container width, never overflows at 320px.
- First check whether `Stat` already supports `size`/alignment needed here; extend it rather than fork.

## 5. `Meter` row (a labelled bar), only if `Progress` cannot do it

Huddle's minutes-by-position bars are `label | bar | value`. Check `Progress` first: if it can render
inline with a start label and end value, add `label`/`valueLabel` slots there and skip a new
component. If not, add `MeterRow` (`label`, `value`, `max`, `valueLabel`, `tone`). Lowest priority.

## 6. `Center` and `Spacer` (tiny)

- `Center`: horizontally centred column with `max-width` (default `min(26rem, 100%)`) and optional
  vertical centering. Replaces the sign-in grid; also fixes the content-box overflow class of bug by
  being `border-box` by construction. May be unnecessary if `Container` can take `size="narrow"` and
  `center`; decide by reading `Container` first.
- `Spacer`: `flex: 1` filler for toolbars. Lowest priority; `margin-inline-start: auto` on the child
  is the usual answer and only 2 uses exist in Huddle. Skip unless it comes up again.

## Cross-cutting rules

- Every primitive is `box-sizing: border-box`, uses `min-width: 0` where it holds text, and takes
  only spacing-scale values (no raw lengths) except explicit track widths.
- Each ships in `@layer ygg.base`, with stories at 320px and 1280px, in light and dark.
- Each is added to `COMPONENTS.md` ("before you build X, use Y") **in the same change**; the table
  row is what makes the next app use it instead of writing CSS.
- Add the repeated shapes to the stylelint config as a *warning* with a message pointing at the
  primitive, e.g. `grid-template-columns` containing `auto 1fr auto` → "use Row".

## Order and effort

1. `Text`/`Heading` `truncate` and `lines`: small, unblocks the rest.
2. `Row` + `RowList`: highest payoff, largest design surface.
3. `Split`.
4. `StatStrip`.
5. `Center`/`Container` tweak, `Meter`, `Spacer`: only if still needed.

## Acceptance

- Migrate Huddle's list rows (`SchedulePage`/`EventCard` body, roster, People, game timeline,
  `PlayerPage` games list) and strips (`TeamSection` record, `PlayerPage` tiles) onto the new
  primitives. Target: remove at least 40 of the 99 flex/grid declarations and the paired
  `min-width`/ellipsis rules, with no visual change at 390px and 1280px.
- No new `className`-only layout wrappers needed for these five shapes.
