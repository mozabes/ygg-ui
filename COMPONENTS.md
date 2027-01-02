# ygg-ui component index

One line per export, for whoever (or whichever agent) is building an app on ygg-ui. **Read this
before hand-rolling a component**: if something here is close, use it and theme it; if it is
close but missing a prop, add the prop to ygg-ui rather than forking it in the app. Storybook
(`yarn storybook` in ygg-ui) shows every one, with tests.

For props and an example, run `npx --no-install ygg-ui docs <Name>`. To point an app's agent files
at these tools, run `npx --no-install ygg-ui init`.

## Before you build it, check here

| About to build... | Use |
|---|---|
| Bottom tab bar (phone nav) | `TabBar`, or `AppShell nav={...}` |
| Side icon rail (desktop nav) | `NavRail`, or `AppShell nav={...}` |
| Rail on desktop + tabs on phone | `AppShell nav={items}` (one list, both layouts) |
| Router-aware links / active nav item | `LinkProvider` once at the root (see "Routing" below) |
| Segmented sub-navigation by route | `Tabs` with `href` on each tab (`variant="pill"`) |
| Segmented control by state | `ToggleGroup`, or `Tabs variant="pill"` when it switches panels |
| Coloured choice buttons (RSVP yes/maybe/no) | `ToggleGroup` with per-option `tone`, `fill`, `size="large"` |
| Page title row with back link + actions | `PageHeader` |
| One-line footer: a rule, fine print at each end | `SiteFooter` with no `columns` (`children` + `end`) |
| Masthead: title row, rule, links on their own row | `Navbar stacked` |
| Phone nav: links behind a menu button at the top right | `Navbar collapseLinks` |
| Icons | `HomeIcon`, `CalendarIcon`, ... (see Icon story); `<Icon>` for custom paths |
| Photo with initials fallback | `Avatar` (`image`, `initials`, `label`; `size="2xLarge"` tops a person's page) |
| Book, film, album or photo tile | `MediaTile` (`src`, `title`, `ratio`) in a `Grid minColumnWidth`; `selected` to pick several |
| One thing's page: its picture beside title, details, buttons | `MediaHeader` |
| Search box and filters above a list | `FilterBar` (`search`, `end`) |
| Two or three fields side by side | `FormRow` |
| "or" between two ways to sign in | `Divider` with words in it |
| List where each row is its own card | `RowList cards` |
| Row you drag to reorder | `Row movable dragging`, or `DragHandle` in its `end`; the dragging itself is your library's |
| Button that opens the file picker | `FileButton`; `FileUpload` for a drop area |
| Slider with its number showing | `Range showValue format` |
| Slider whose number can be typed (settings panels) | `Range editable onValueChange` |
| Figures that line up, a running clock | `Text numeric` |
| Count / status pill | `Badge` (counts), `Tag` (status) |
| Key/value facts | `DescriptionList` |
| Docs-style table you write as markup (cells hold anything) | `SimpleTable` |
| Data table, sortable | `Table` (+ `StatusCell`, `NumberCell`, `UserCell`, ...) |
| Rows that open to show details | `Table renderExpanded` (`bordered={false}` to drop the frame) |
| Month view with a mark on certain days | `Calendar fill` with `renderDay` + `dayLabel` |
| Download link / button | `Button href download`, or `Row href download` |
| Optional number field | `NumberInput nullable` |
| Number you drag to change (tool panels) | `NumberInput scrub` |
| Pick several from a list | `MultiSelect`; `CheckboxGroup` for a handful |
| Search as you type against a server | `Combobox` or `MultiSelect` with `onQueryChange`, `filter={false}`, `loading` |
| Birth date, or any far-off date | `DatePicker editable` (type it) and its month and year menus |
| Time of day | `TimePicker` |
| Form with validation | `Form`: it checks `required`, types, `min`/`max` and shows each message in its field. `errors` for the server's |
| Wide table on a phone, with the names kept in view | `Table stickyColumn`, `SimpleTable stickyColumn` |
| Table in pages | `Table pageSize`; `rowCount` with `onPageChange` when the server pages |
| Your brand's colours, corners and fonts | `defineTheme({ accent, radius, font })` with `ThemeStyle` |
| A control ygg-ui lacks | `usePopover`, `useRovingFocus`, `FieldShell` + `useFieldIds` (see "Build your own") |
| Headline number | `Stat` |
| Charts (line, bar, heatmap, donut, ...) | Not in ygg-ui: `@mozabes/ygg-charts` (sibling repo, its `CHARTS.md`), which reads ygg-ui's tokens |
| "Are you sure?" | `AlertDialog`, never `window.confirm` |
| Bottom/side sheet that blocks the page | `Drawer` (`placement="bottom"` on phones) |
| Non-blocking side panel | `Sheet` |
| Button-styled anything | `Button` (variants: primary/success/warning/danger, default, neutral/text; `dashed`) |
| Clickable card | `Card interactive`; `Card href` when it goes somewhere |
| Empty list / failed load | `EmptyState` / `ErrorState` |
| List row: avatar / title + subtitle / status | `Row` (`start`, `end`, `startWidth`; `href`/`onClick` make it pressable), in a `RowList` |
| One-line ellipsis, clamp to n lines | `Text`/`Heading` with `lines={1}` / `lines={n}` (never hand-write `text-overflow`) |
| Row of equal numbers (W/D/L, totals) | `StatGroup` (`divided` for a bordered strip) of `Stat`s |
| `label | bar | value` meters | `Progress layout="inline"` with `valueLabel`, `labelWidth`, `valueWidth` |
| Styled single choice (season switcher) | `Select` (themed open list), `variant="button" inline` for a header control |
| Flex row/column with gaps | `Stack` (`gap`, `padding`, `direction`, `grow`) |
| Responsive grid | `Grid minColumnWidth="14rem"` |
| Side column beside a main one (filters, settings) | `Grid aside="start"` (`asideWidth`, `stickyAside`) |
| Titled stretch of a page | `Section` (`title`, `lede`) |
| Bulleted or numbered list | `List items={[...]}` |
| Code block that scrolls or wraps | `Code block maxHeight="20rem" wrap` |
| Solid colour block, accent edge, drop area | `Card variant="solid" / "accent" / "dashed"` (`hue`) |
| A coloured word or legend key | `Text hue`, `Swatch` |
| Mock app window around a demo | `WindowFrame` |
| Reading-width page column, centred form (sign-in) | `Container size="xSmall"`; in a `Cover` for the middle of the screen |
| Cards of different sizes (bento), a 12-column page | `Grid columns collapse` + `GridItem span rowSpan` |
| Columns that become a stack by their own width | `Switcher` |
| Shelf that scrolls sideways | `Reel` |
| Photo wall, uneven cards | `Masonry` |
| Something for phones only, or never on them | `Show below="40rem"` / `above="40rem"` |
| Date and time in one field | `DateTimePicker` |
| Unread count on a bell | `Indicator` |
| Title you can rename in place | `EditableText` |
| "Read more" | `ShowMore` |
| Chat, comments between people | `MessageList` + `Message`; `MentionInput` to write one |

## Index

### Actions
- **Button** — filled / outline / ghost variants, `prefix`/`suffix`, `loading`, `dashed`; `circle` or `square` for a single icon. With `href` it is a link: routes go through the router (LinkProvider), absolute URLs and `target` stay plain anchors; native props such as `aria-current` carry over.
- **CopyButton** — copies `value`, shows a tick.
- **Toggle** — two-state button (`aria-pressed`), `tone` for the pressed colour.
- **ToggleGroup** — segmented control; `single` like radios, `multiple` like checkboxes; per-option `tone`; `fill`.
- **Toolbar**, ToolbarSeparator — roving-focus row of controls.

### Typography
- **Heading**, **Text**, Kbd, Blockquote, Prose, Highlight — type scale; `Text` and `Heading` take `tone` (`inherit` for text inside a link or button), `size`, `lines` (`1` = ellipsis, `n` = clamp; includes `min-width: 0`). `Text display` sets big figures in the display face; sizes `5xLarge` and `6xLarge` are fluid, for page headlines and scoreboard figures. Tokens `--ygg-heading-{font-weight,text-transform,letter-spacing}` suit a display face with one weight or set in capitals.
- **Code** — inline or block, `copyable`, `lineNumbers`, `maxHeight`, `wrap`. `language="json|ts|tsx|js|sh|bash"` highlights (dependency-free; `plain` turns it off). Style it with `--ygg-code-{background,color,border,header-background,muted}` and token colours `--ygg-code-{comment,keyword,string,number,property,function,type,variable,punctuation}`, e.g. a dark block inside a light theme.
- **Link** — anchor; internal links route through LinkProvider, external get an icon.
- **LinkProvider**, `matchHref`, `useLinkComponent`, `useIsLinkActive`, RoutedLink — router integration.
- FormatNumber, FormatDate, RelativeTime, FormatBytes — `Intl` formatting as components.
- **Icon** + ~70 named icons (`HomeIcon`, `CalendarIcon`, `UsersIcon`, `ChatIcon`, `PlusIcon`, `EditIcon`, `TrashIcon`, `ChevronLeftIcon`, ...) — 1em, `currentColor`, `label` makes them meaningful.

### Layout
- **AppShell** — header + navigation + main (+ aside, footer). `sidebar` (drawer on phones) and/or `nav` items (rail on desktop, bottom tabs on phones). `--ygg-app-shell-header-height` for a header taller than 3.5rem.
- **PageHeader** — back link, title, subtitle, actions, eyebrow.
- **Section** — a titled stretch of a page: `title` (`<h2>`; optional, for an untitled ruled band with `aria-label`), `lede`, `size`, `hue`/`rule` underline, `divider` (a rule across the top; `--ygg-section-divider`; `divider="heavy"` for a thick newspaper rule).
- **Container** — max-width column (`xSmall`..`xLarge`, `full`, `custom`), `as` (e.g. `main`). `custom` reads `--ygg-container-max`; `--ygg-container-gutter` sets the side padding for every size. `gutter={false}` (with `centered={false}`) caps a reading width inside an already padded page.
- **Stack** — flexbox with token gaps/padding.
- **Row**, **RowList** — leading / body / trailing media row (truncating body); optional link or button; `detail` adds a column after the body that drops under it on a phone (a schedule row: time | matchup | where to watch | result); `RowList` adds `<ul>` semantics and hairlines.
- **DragHandle** — the grip to pick a row up by; `Row` has the lifted look (`dragging`), its own card (`card`) and the grab cursor (`movable`).
- **FilterBar** — search box, filters, and an `end` slot above a list; wraps. **FormRow** — fields side by side in equal widths; stacks when narrow.
- **Grid** — fixed `columns`, responsive `minColumnWidth`, or a side column with `aside`; a child with `data-span="full"` takes the row.
- **GridItem** — a `Grid` cell that takes more columns (`span`, or `full`) or rows (`rowSpan`); `Grid columns collapse` makes one column of it all under 40rem.
- **Switcher** — equal columns that all stack at once, under a `threshold` of their own width.
- **Center** — its children in the middle, both ways. **Cover** — the same for a whole screen, with a `top` and `bottom`.
- **Reel** — one row that scrolls sideways (`itemWidth`, `snap`). **Masonry** — columns of different heights with no holes.
- **Bleed** — out through the padding around it, to the edge of a card or `Container`. **Show** — only `above` or `below` 40rem or 60rem of screen.
- **List** — bulleted or numbered `items`.
- AspectRatio, Divider, Splitter (resizable panes), ScrollArea, Collapsible, Affix (sticky after scroll).
- **Card** — `header`, `footer`, `image`, `interactive`, `href`; `variant` (`solid`, `accent`, `dashed`, `ghost`), `hue`, `selected`; `fill` lets content grow or centre in a card that shares a row's height; `gap` spaces the body's children; `padded={false}` leaves only the frame.

### Forms
- **Form** — validates by default: the submit stops, messages show in the fields and the first one gets the focus. `errors` by field name for what the server says; `noValidate` opts out. FormField (wires `label`/`helpText`/`error` to any control), Fieldset, Label.
- **Input**, Textarea, PasswordInput, SearchInput, NumberInput, PinInput, TagsInput — text entry; `label`, `helpText`, `error` built in (PinInput takes only a boolean `error`).
- **Select** — a native `<select>`. In Chrome 135+/Safari 27+ with a mouse the open list is themed from tokens (`appearance: base-select`); on touch and in Firefox it is the OS picker. `variant="button"` + `inline` for a compact header control. Options must be plain text. **Combobox** — type to filter (use it past ~12 options); `onQueryChange`, `filter={false}` and `loading` for results from a server. **MultiSelect** — the same, for several.
- Checkbox, CheckboxGroup, Radio, RadioGroup, **Switch** — native inputs, restyled.
- Range (`showValue` puts the number beside the label, `editable` a field after the track to type it in), RangeSlider, XYPad (one handle for two numbers), Rating, ColorPicker.
- **Calendar**, **DatePicker**, DateRangePicker — `YYYY-MM-DD` strings. `DatePicker` has month and year menus, `editable` (type the date) and `clearable`. **TimePicker** — `HH:MM`, typed or picked from a list. `Calendar` also does month views (`fill`, `renderDay`, `dayLabel`).
- **DateTimePicker** — both in one field, `YYYY-MM-DDTHH:MM`; `defaultTime`, `min`, `max`. **MonthPicker** — `YYYY-MM`.
- **MentionInput** — a text area that offers `options` once you type `@`. **TransferList** — tick and move between two lists; `searchable`.
- **FileButton** — a Button that opens the file picker. FileUpload — drop zone + list; says which files it refused and why (`accept`, `maxSize`, `onReject`).

### Data display
- **SimpleTable** — styled native `<table>` you fill with thead/tbody/tr/td; `density`, `striped`, `bordered`, `caption`, `header="rule"` (plain labels over a heavy rule), `verticalAlign="middle"`, `mono` (tabular figures); `data-align="end"` on a cell right-aligns a number; row markers on `<tr>`: `data-highlight` (your row), `data-muted`, `data-break="strong"|"dashed"` (a group or cut line); `<tfoot>` rows are totals; a `Link data-row-link` in a cell makes the whole row a link; `stickyColumn` pins the first column. Use `Table` for sorting/selection.
- **Table** — columns/rows, sorting, pages (`pageSize`), selection, `stickyColumn`, expandable rows, `rowProps`, column `footer`; cells: DateCell, EditableCell, StatusCell, NumberCell, UserCell, ActionsCell.
- **DescriptionList** — key/value pairs.
- **Stat** — headline number with label and change. **StatGroup** — equal-width row of Stats, optional bordered/divided strip, wraps when narrow.
- Timeline, TreeView.
- **Badge** (counts, dots), **Tag** (status labels, removable).
- **Indicator** — a count or a dot on the corner of a button, icon or `Avatar`; `label` says what it means.
- **EditableText** — text edited where it stands; Enter saves, Escape goes back. **ShowMore** — cuts long content to a `height`, with a button for the rest.
- **MessageList**, **Message** — a conversation: bubbles from `me` or `them`, `continued`; stays at the bottom as new ones arrive.
- **Avatar**, AvatarGroup — image with initials fallback.
- Progress (bar or ring; `layout="inline"` + `valueLabel` for labelled meters), VirtualList, InfiniteScroll.

### Media
- **MediaTile** — picture with a title under it, as a link or button; the title stands in for a missing picture. **MediaHeader** — a picture beside its title, details and buttons; stacks when narrow.
- Image (lazy, fade-in, fallback when there's no `src` or it fails, `ratio`, `width`, `rounded` by size or `circle`; `darkSrc` for a dark-theme version of a logo), Lightbox (arrow keys, or a swipe on a phone), Carousel (scroll-snap), MediaPlayer (double tap a side of the video to jump 10 s; `expanded` + `onExpandedChange` add a theater button).
- **CompareSlider** — two pictures and a divider to drag: before and after.

### Feedback
- **Alert** (inline, closable), Banner (page-wide), **Callout** (docs-style block).
- **AlertDialog** — confirm destructive actions.
- **ToastProvider** + `useToast()` — transient messages.
- Spinner, Skeleton, **EmptyState**, ErrorState.

### Overlays
- **Dialog** — centred modal. **Drawer** — modal panel from an edge. **Sheet** — non-modal edge panel.
- Popover, Tooltip, HoverCard.
- **Dropdown** + **Menu**, MenuItem, MenuLabel, MenuDivider — action menus. ContextMenu — right-click, or a long press on a phone.
- CommandPalette, Tour.

### Navigation
- **TabBar** — phone bottom tabs (icon over label, badges, safe-area aware).
- **NavRail** — desktop icon rail with header/footer slots.
- **Tabs** — tabpanels, or route links when tabs have `href`. `line`/`pill`, `fill`, `actions`.
- **Sidebar**, SidebarItem, SidebarLabel, SidebarDivider — collapsible labelled nav column.
- Navbar, NavigationMenu, Menubar — desktop top navigation. `Navbar contained plainLinks`: full-bleed bar with content aligned to a Container, links without underline or external icon; `linksAlign="end"` puts them on the right; `wrapLinks` gives them their own row on a phone; `collapseLinks` puts them behind a menu button at the end of the bar on a phone; `stacked` always does, under a rule (a masthead). Current link from `aria-current` (`useIsLinkActive`).
- Breadcrumb, Pagination, Stepper, VerticalTabs, Accordion, Details, TableOfContents.
- Dock — floating row of icon buttons or links. BackToTop.
- **PrevNext** — previous / next page links at the foot of a docs page (router links).

### Marketing and docs pages
- **Hero** — `eyebrow`, `title` (the `<h1>`), `lede`, `actions`, `align`, `size` (`small`, `compact`, `display`), `marker`, `art`, `contained`. **Eyebrow** — the small uppercase label above a heading.
- **FeatureCard** (`label`, `title`, `hue`, body) and **StatCard** (`label`, `value`, body) — cards for feature and number grids; lay them out with `Grid`.
- **WindowFrame** — a mock app window around a demo or screenshot. **Swatch** — a small square of one hue, for a legend or a marker.
- **SiteFooter** — `brand`, `columns` of links (internal ones route, `external` opens a tab), fine print as children and `end`; `contained` aligns it to a Container. With no `columns` or `brand` it is one line under the rule (`--ygg-site-footer-border`).

### Utility
- **defineTheme**, **ThemeStyle**, `accentVars` — a whole theme, light and dark, from a colour, corners and fonts; or only the accent.
- VisuallyHidden, FocusTrap. **ThemeToggle** (`auto` adds a follow-the-system choice; with no `ygg-theme-*` class on `<html>` the page follows `prefers-color-scheme`, and an explicit class always wins).
- Hooks: `useControllableState`, `useDisclosure`, `useMediaQuery`, `useHotkeys`, ...
- Build your own: `usePopover` (a floating panel), `useRovingFocus` (arrow keys, one Tab stop), **FieldShell** + `useFieldIds` (label, help, error and `Form` messages), HiddenValue (form value), `mergeRefs`, `useMergedRefs`, `composeHandlers`, and the types `PropsOf`, `FieldProps`, `StyleWithVars`.

## Rules for app code

### Routing

Wrap the app once so every ygg-ui link uses the router and nav items light up on their own:

```tsx
import { Link, useLocation } from 'react-router';
import { LinkProvider, matchHref, type LinkComponentProps } from '@mozabes/ygg-ui';

const RouterLink = ({ href, ...rest }: LinkComponentProps) => <Link to={href} {...rest} />;

export function YggRouting({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <LinkProvider component={RouterLink} isActive={(href, end) => matchHref(pathname, href, end)}>
      {children}
    </LinkProvider>
  );
}
```

Give nav items absolute hrefs (`/t/${teamId}/schedule`); `end` on index routes.

### Styling

- **Categories, not status**: `--ygg-spectrum-{coral,amber,mint,sky,violet}` for families, series and calendars.
  For a bright fill under dark text use `--ygg-solid-<hue>` with `--ygg-solid-label`. Components take a `hue` prop.
- **Filled surfaces** you draw yourself use `--ygg-fill-<role>` with `--ygg-fill-<role>-label`.
- **A whole theme**: `defineTheme({ accent, background, panel, text, border, radius, font, density, light, dark, tokens })`
  works out both modes and keeps text readable on any accent. Render `<ThemeStyle theme={theme} />` at the root, or write
  `theme.css` to a file.
- **One accent only**: `accentVars('#e8452c')` returns the primary ramp, its labels, tints, links and focused borders
  as CSS variables; spread it into `style` (on a subtree also add `className="ygg-accent"` so the tinted
  surfaces re-derive) or set each entry on `document.documentElement` with `style.setProperty`. See the `Theming` story.
- **Theme in one stylesheet** that overrides `--ygg-*` (see README / `Theming` story). Brand
  colours a component should use belong in a `--ygg-*` role or component token, not in app
  variables that screens reference directly.
- **App CSS lays things out; it doesn't invent a scale.** In `*.module.css` use the tokens:
  spacing `--ygg-spacing-{3x-small,2x-small,x-small,small,medium,large,x-large,2x-large,...}`,
  type `--ygg-font-size-{2x-small..4x-large}`, `--ygg-font-weight-*`, radii
  `--ygg-border-radius-{small,medium,large,x-large,pill,circle}`, colours from the chrome
  groups (`--ygg-text-muted`, `--ygg-surface-raised-color`, `--ygg-panel-border-color`, tints).
  No raw `px`/`rem` for spacing, font size or radius; no hex colours.
- **Layout has primitives; don't hand-write it.** `LAYOUT.md` (`ygg-ui layout`) says which to use and what each does on a narrow screen. `Row`, `Stack`, `Grid`, `FormRow`, `FilterBar`, `MediaHeader`, `StatGroup`, `Container` and `Text lines` cover the repeated shapes (media rows, space-between headers, equal-cell strips, truncation). If you are about to write `grid-template-columns`, `text-overflow` or a `min-width: 0` for a text child, check the table above first.
- Check it: `ygg-ui check` needs nothing installed and also catches unknown token names and hand-built
  controls. If the app uses stylelint, `{ "extends": ["@mozabes/ygg-ui/stylelint"] }` enforces the same
  CSS rules in the editor (add `--allow-empty-input` when there may be no `*.module.css` yet).

## Smaller CSS (per-component entry points)

`@mozabes/ygg-ui/styles` is everything (~200 kB, 30 kB gzipped). To ship only what an app uses, import the base once, then one stylesheet per component you render (each already includes the CSS of what it builds on):

```ts
import '@mozabes/ygg-ui/css/base.css';   // layer order, tokens, themes, page defaults
import '@mozabes/ygg-ui/css/button.css';
import '@mozabes/ygg-ui/css/simple-table.css';
```

Names are the component folders in `src/components/`. Forgetting one leaves that component unstyled. Class names match the full build, so mixing both is harmless.
