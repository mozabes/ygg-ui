# Layout with ygg-ui

Pages are built from a few pieces that each do one thing. You should not need a stylesheet for
layout: if you are about to write `display: grid` or a media query, look here first.

## Start from the outside

1. **The frame.** An app: `AppShell`. A site: `Navbar`, `Container` and `SiteFooter`. One thing in the
   middle of the screen: `Cover`.
2. **The width.** `Container` caps it. `AppShell`'s main area is already padded, so put a `Stack` straight in it.
3. **The rhythm.** One `Stack` down the page sets the space between everything. Children have no margins,
   except `Section`: it brings its own space above, so put Sections straight in the page, not in a `Stack` with a gap.
4. **The pieces.** `Grid`, `Row`, `Card` and the rest go inside that Stack.

## Which one

| You want | Use |
|---|---|
| Things under each other, or side by side | `Stack` (`direction="row"`; `wrap` lets a row break) |
| Things at both ends of a line | `Stack direction="row" justify="between" align="center" wrap` |
| Picture, words, then a status | `Row`, in a `RowList` |
| As many equal cards as fit | `Grid minColumnWidth="16rem"` |
| A side column beside the page | `Grid aside="start"` or `"end"` |
| Cells of different sizes: a 12-column page, a bento | `Grid columns={12} collapse` with `GridItem span={8}` |
| Two or three equal columns that all stack at once | `Switcher threshold="30rem"` |
| Cards of different heights with no holes | `Masonry` |
| A shelf that scrolls sideways | `Reel itemWidth="10rem"` |
| Something in the middle of a box | `Center minHeight="12rem"` |
| A sign-in, a welcome, a 404 | `Cover` with a `Container size="xSmall"` in it |
| A readable column of text | `Container size="medium"` |
| A photo to the edge of a padded card or page | `Bleed` |
| Two or three fields on a line | `FormRow` |
| A search box and filters over a list | `FilterBar` |
| Something only on phones, or never on them | `Show below="40rem"` / `Show above="40rem"` |
| Panes the reader can resize | `Splitter` |
| A box that scrolls | `ScrollArea` |

## What happens when it gets narrow

Some pieces look at the room they are in, so they also work in a card, a drawer or a side column. The
rest look at the screen. No need to open the built CSS: this is all of it.

| Piece | Looks at | Changes at | What happens |
|---|---|---|---|
| `Grid minColumnWidth` | its room | whenever one fewer fits | Drops a column, down to one. A leftover card keeps its column's width |
| `Switcher` | its room | `threshold`, 30rem | All in a row becomes all in a stack |
| `Masonry` | its room | whenever one fewer fits | Drops a column, down to one |
| `FormRow` | its room | `minFieldWidth`, 8rem a field | Fields go onto the next line |
| `StatGroup` | its room | `minCellWidth`, 5rem a cell | Cells go onto the next line |
| `MediaHeader` | its room | 14rem beside the picture | The words go under the picture |
| `FilterBar`, `PageHeader` | their room | when it no longer fits | Actions go onto the next line |
| `TransferList` | its room | 36rem | The sides stack |
| `Row detail` | the screen | 40rem | `detail` goes under the body; `start` and `end` stay |
| `Grid columns collapse` | the screen | 40rem | One column, whatever the spans |
| `Stepper` | the screen | 40rem | Labels go under the numbers |
| `Navbar collapseLinks` | the screen | 40rem | Links go behind a menu button |
| `AppShell` | the screen | `breakpoint`, 48rem | The sidebar becomes a drawer, `nav` becomes bottom tabs, `aside` is hidden |
| `Grid aside` | the screen | 60rem | The side column goes above or below, in the order written. `stickyAside` lets go |
| `Hero art` | the screen | 60rem | The art goes under the words |

These never change by themselves:

- `Stack direction="row"` stays a row. Add `wrap`, or use `Switcher`.
- `Grid columns={3}` stays three columns. Add `collapse`, or use `minColumnWidth`.
- `Container` keeps the same gutter, `--ygg-container-gutter` (1rem).
- `Table` and `Reel` scroll sideways inside themselves, so the page never does. `stickyColumn` keeps a table's first
  column in view.

## Space

`gap` and `padding` take names from one scale. Small steps belong inside a thing, large ones between things.

| Name | Size | For |
|---|---|---|
| `3xSmall`, `2xSmall` | 0.125, 0.25rem | A title and the line under it |
| `xSmall`, `small` | 0.5, 0.75rem | Buttons in a row, an icon and its label |
| `medium`, `large` | 1, 1.25rem | Fields in a form, cards in a grid |
| `xLarge`, `2xLarge` | 1.75, 2.25rem | A heading block and what follows |
| `3xLarge` | 3rem | Between sections of a page |
| `4xLarge` | 4.5rem | Around a hero. Rarely right between sections |

Unsure between two, take the larger. Buttons always have a gap, at least `small`.

## Common mistakes

- **A long word pushes the page wide.** A flex or grid child won't shrink below its content. `Row`,
  `GridItem`, `Switcher` and `Stack grow` handle it; for cut-off text use `Text lines={1}`.
- **Margins on children.** They add to the `gap`. Put the space on the parent.
- **`100vh` on a phone** is taller than what you can see. `Cover` and `AppShell` use `100dvh`.
- **`Show` around something heavy.** Hidden is still rendered. Use `useMediaQuery` to render one or the other.
- **A `GridItem` wider than its grid** makes extra columns. Use `span="full"`, or `collapse`.
- **`Masonry` for a ranked list.** It reads down the columns, not across.

## Page shapes

Whole layouts to copy. Print one with `ygg-ui layout <name>`; bigger screens are under `ygg-ui recipe`.
