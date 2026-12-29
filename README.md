# ygg-ui

React components for people and their agents, with no dependencies beyond React. About 100
components, a generated design-token system, and themes (dark, light, and your live Omarchy
desktop theme).

```bash
npm install @mozabes/ygg-ui
```

**Site:** https://ygg-ui.mikeobrien.io/ · **Storybook:** https://ygg-ui.mikeobrien.io/storybook/

![A small team app built from ygg-ui components, in the dark theme](.github/components.png)

## For agents

Agents invent buttons when they can't tell one exists, and guess props when they can't read them.
The package ships a `ygg-ui` command so they can look things up and check their work. It runs from
`node_modules` and needs nothing else.

```bash
npx ygg-ui init                        # add these steps to the project's AGENTS.md / CLAUDE.md
npx ygg-ui search delete confirmation  # find a component by what you're building
npx ygg-ui docs Table Dialog           # props, defaults, types and a compiled example
npx ygg-ui recipe list                 # a whole screen: sign-in, list, settings or dashboard
npx ygg-ui layout                      # which layout piece to use, and what each does on a phone
npx ygg-ui tokens spacing              # design token names
npx ygg-ui check                       # what the type checker can't catch
npx ygg-ui adopt                       # how much of the app is on ygg-ui, and what else could be
```

| `check` reports | Example message |
|---|---|
| A token that doesn't exist | `--ygg-spacing-mediun` … Did you mean `--ygg-spacing-medium`? |
| A control built by hand | `<button>`: use Button (or Toggle, CopyButton) |
| Browser dialogs | `window.confirm`: use AlertDialog or useConfirm |
| Literal colours and sizes in CSS modules, colours in inline `style` | Use a `--ygg-*` token |
| Another component library | ygg-ui covers this |

It reads text, so a clean run doesn't prove the UI is right. `ygg-allow` on a line (or the line
above) marks a deliberate exception.

Also shipped: [`AGENTS.md`](AGENTS.md) (setup, conventions, common mistakes),
[`COMPONENTS.md`](COMPONENTS.md) (one line per component), and on the site `llms.txt`,
`llms-full.txt` and every reference at its own URL. The references are generated from the source by
`yarn build`, which fails if an example stops compiling.

### Does it help?

A before-and-after test: 18 fresh agents built three screens that no recipe covers (a match report form, a
message inbox and a billing page), nine with version 1.2.0 and nine with the tooling above.

| Average for one screen | Before | After |
|---|---|---|
| Lines of code | 230 | 178 |
| Tokens | 80k | 75k |
| Tool calls | 7.1 | 7.1 |
| Time (median) | 46 s | 41 s |
| Times it read type definitions or built code | 4.7 | 2.4 |
| Screens that did everything asked | 9 of 9 | 9 of 9 |
| Screens with an accessibility violation | 6 of 9 | 0 of 9 |

So it led to less code and less digging, not clearly faster work. What to know about the numbers:

- The time difference is within the spread between runs.
- About 36k of the tokens are the agent's own setup, the same on both sides.
- "Before" is an older version, so newer components count as well as the tooling.
- The accessibility gain comes from fixes in the components, not from the agents.
- Three runs per screen, all with one model.
- An earlier test showed half the tool calls, on screens the recipes were written for. That didn't repeat here.

The tasks and the script that opened and used every result are in [`docs/agent-test`](docs/agent-test).

### Not there yet

- No drag-and-drop lists, rich text editor or scheduler. `ygg-ui search` says so when asked for one.
- In the test above, agents still opened the built files, mostly to see how a layout behaves on a narrow screen.
  `ygg-ui layout` now answers that; the test hasn't been run again since.

## Principles

- **Only React.** The built package imports `react` and nothing else (React 19+ is a peer
  dependency). Styling is plain CSS Modules compiled into one stylesheet.
- **The platform first.** Floating panels use the native `popover` attribute and CSS anchor
  positioning; modals use `<dialog>`. Both live in the browser's top layer, so nothing clips
  them and there are no portals or z-index wars. Form controls are real `<input>`s and
  `<select>`s underneath.
- **Open APIs.** Every component takes `className`, `style`, `ref` and the native props of
  the element it renders (see [Conventions](#conventions)). Stateful components work
  controlled (`value` + `onChange`) or uncontrolled (`defaultValue`).
- **Keyboard everywhere.** Menus, menubars, tabs, toolbars, trees, calendars, listboxes and
  sliders follow the standard arrow-key / Home / End / typeahead patterns.
- **Tokens, not values.** Components only reference `--ygg-*` custom properties, so a theme
  is a stylesheet swap.

## Size

The package ships one readable file per component, so a bundler keeps only what you import. Minified and
gzipped, without React: `Button` 1.3 KB, `Dialog` 4.6 KB, `Table` and `Dialog` 8 KB. `yarn test:size` checks it.

## Setup

Import the stylesheet once at your app root. It carries the cascade-layer order, every token,
all themes and the component styles.

```ts
import '@mozabes/ygg-ui/styles';
```

With no theme class the page follows the system's light or dark setting (dark without a preference).
Pin one with a class on `<html>` or `<body>`:

```ts
document.documentElement.classList.add('ygg-theme-light');
```

## Usage

```tsx
import { Button, Dialog, Input, ToastProvider, useToast } from '@mozabes/ygg-ui';

function Invite() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>Invite</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        label="Invite someone"
        footer={<Button variant="primary" onClick={() => toast({ title: 'Sent', variant: 'success' })}>Send</Button>}
      >
        <Input label="Email" type="email" autoComplete="email" />
      </Dialog>
    </>
  );
}

<ToastProvider><Invite /></ToastProvider>;
```

## Conventions

- `className` and `style` go on the component's outermost element.
- Every component names its outer element with `data-slot` (`button`, `page-header`), and parts
  worth styling have names too (`tabs-tab`, `dialog-title`, `select-input`). The names are public API; the DOM nesting between them is not.
  The idea is borrowed from [UI SDK](https://ui-sdk.dev)'s `data-slot` attributes, so agents can
  look parts up. ygg-ui does not depend on UI SDK.
- `ref` and the remaining native props go on its main element. For form controls that is the
  native control, so `ref.current.focus()`, `name`, `autoComplete`, `onBlur` and friends work as
  they would on a bare `<input>`.
- Text fields, `Select`, `Combobox`, `MultiSelect` and the date and time pickers take `label`, `helpText` and `error`;
  `Switch`, `Checkbox` and `Radio` take `label` and `helpText`. Others differ.
- `size` on controls is `small | medium | large`.
- Floating panels (Popover, Dropdown, Tooltip) take `placement`: `top | bottom | left | right`, each
  with `-start` / `-end`. `Drawer` takes `start | end | top | bottom`.
- Values are `value` / `defaultValue` / `onChange`. Open state is `open` / `defaultOpen` /
  `onOpenChange` for panels and `open` / `onClose` for modals (`AlertDialog`: `onConfirm` / `onCancel`).
- Dates are plain `YYYY-MM-DD` strings, so they never carry a time zone.

## Components

| Group | Components |
|---|---|
| Actions | Button, CopyButton, Toggle, ToggleGroup, Toolbar |
| Typography | Heading, Text, Kbd, Blockquote, Prose, Highlight, Code, Link, Icon (and about 70 named ones), FormatNumber, FormatDate, RelativeTime, FormatBytes |
| Layout | AppShell, PageHeader, Container, Section, Stack, Row, Grid, GridItem, Switcher, Center, Cover, Reel, Masonry, Bleed, Show, List, AspectRatio, Divider, Splitter, ScrollArea, Collapsible, Card, Affix |
| Forms | Form, FormField, FormRow, Fieldset, Label, Input, Textarea, Select, Combobox, MultiSelect, NumberInput, SearchInput, PasswordInput, PinInput, TagsInput, Checkbox, CheckboxGroup, Radio, RadioGroup, Switch, Range, RangeSlider, XYPad, Rating, ColorPicker, Calendar, DatePicker, DateRangePicker, DateTimePicker, MonthPicker, TimePicker, MentionInput, TransferList, FileUpload, FileButton, FilterBar |
| Data display | Table (+ DateCell, EditableCell, StatusCell, NumberCell, UserCell, ActionsCell), SimpleTable, DescriptionList, Stat, StatGroup, Timeline, TreeView, Badge, Indicator, Tag, Avatar, AvatarGroup, Progress (bar and ring), EditableText, ShowMore, Message, MessageList, VirtualList, InfiniteScroll |
| Media | MediaTile, MediaHeader, Image, Lightbox, Carousel, CompareSlider, MediaPlayer (audio + video) |
| Feedback | Alert, AlertDialog, Banner, Callout, Toast, Spinner, Skeleton, EmptyState, ErrorState |
| Overlays | Dialog, Drawer, Sheet, Popover, Tooltip, HoverCard, Dropdown, Menu (+ submenus, checkable items), ContextMenu, CommandPalette, Tour |
| Navigation | Navbar, NavRail, TabBar, Sidebar, NavigationMenu, Menubar, Breadcrumb, Tabs, VerticalTabs, Pagination, Stepper, Accordion, Details, TableOfContents, Dock, BackToTop |
| Marketing and docs | Hero, Eyebrow, FeatureCard, StatCard, SiteFooter, PrevNext, WindowFrame, Swatch |
| Utility | VisuallyHidden, FocusTrap, DragHandle, LinkProvider, ThemeToggle, ThemeStyle |

Every component has Storybook stories; run `yarn storybook` to browse them.

## Layout

[`LAYOUT.md`](LAYOUT.md) says which piece to use for what, exactly what each does as the screen narrows, and
which spacing belongs where. The [layout page](https://ygg-ui.mikeobrien.io/layout) shows the same with whole
pages you can narrow to a phone. `ygg-ui layout` prints it.

## Hooks

`useControllableState`, `useDisclosure`, `useMediaQuery`, `usePrefersReducedMotion`,
`useLocalStorage`, `useClickOutside`, `useEventListener`, `useHotkeys`
(`useHotkeys({ 'mod+k': open })`, where `mod` is ⌘ on Apple platforms and Ctrl elsewhere).

### Building your own components

The pieces ygg-ui is made of are exported too: `usePopover` (a floating panel), `useRovingFocus`
(arrow keys, one Tab stop), `FieldShell` + `useFieldIds` (label, help, error, and the messages of a
surrounding `Form`), `HiddenValue`, `mergeRefs`, `composeHandlers` and the `PropsOf` type.
`examples/usePopover.tsx`, `FieldShell.tsx` and `useRovingFocus.tsx` are worked examples.

## Tokens

`@mozabes/ygg-ui/tokens` lists every `--ygg-*` token, generated from the CSS:

```ts
import { cssVar, readToken, vars, type TokenName } from '@mozabes/ygg-ui/tokens';

<div style={{ padding: cssVar('spacing-medium'), color: vars['text-muted'] }} />;
ctx.fillStyle = readToken('color-primary-500'); // the live computed value, for canvas/WebGPU
```

Families: `color-<hue>-<50…950>` (primitive and semantic: primary, success, warning, danger,
neutral, info), `tint-<role>-{background,foreground,border}`, `font-*`, `spacing-*`,
`border-radius-*`, `shadow-*`, `transition-*`, `z-index-*`, `input-*`, `panel-*`,
`surface-*`, `body-*`, `text-{strong,muted,faint,accent}`,
`fill-<role>{,-hover,-active,-label}`, `spectrum-{coral,amber,mint,sky,violet}`, `solid-{coral,amber,mint,sky,violet,label}`.

## Theming

The default palette is charcoal surfaces, a near-white primary on dark and near-black on light,
and five spectrum hues that also supply danger, warning, success and info.

- `--ygg-spectrum-*` tells categories apart (component families, chart series). Use the status
  variants for status.
- `--ygg-solid-*` are the same hues kept bright in every theme, for surfaces under
  `--ygg-solid-label`. `Card`, `FeatureCard`, `Section` and `Text` take a `hue` prop.
- `--ygg-fill-<role>` and its `-hover`, `-active`, `-label` are what filled controls paint with.
  They point into the ramp: step 400 under a 950 label on dark, 600 under 50 on light and Omarchy
  (light's warning is the exception: bright 400 under 950).
  If you override only some steps of a ramp, override the ones your theme's fills use.

> **Upgrading from 1.6:** `Form` validates by default (`noValidate` for the old behaviour). A `Button` with
> `href` is a link to assistive tech and tests, not a button. `--ygg-card-border-*` and the radius tokens now
> reach cards, buttons and fields, so a theme that set them will look different. `--ygg-secondary-text-color`,
> `--ygg-card-padding` and `--ygg-input-filled-*` did nothing and are gone. So are focus rings, with
> `--ygg-input-focus-ring-{color,offset}`: keyboard focus now shades the control (`--ygg-focus-wash`).

> **Upgrading from 1.2:** the colours changed, and dark-theme filled controls moved from ramp step
> 600 to 400. `FormatDate` and `RelativeTime` now read a `YYYY-MM-DD` string as that local day (it
> showed a day early west of UTC), and `ActionsCell` accepts icon components such as `<TrashIcon />`.

Themes are generated from TypeScript sources by `yarn tokens:build`:
`tokens/source/themes/{dark,light}.ts`, plus Omarchy themes derived from terminal palettes. On a
machine running Omarchy, the build also mirrors the current desktop theme into
`ygg-theme-omarchy-current`.

The quickest way to theme an app is `defineTheme()`. It writes both modes and works out labels, hovers,
tints, links and focused borders that stay readable on your accent:

```tsx
import { defineTheme, ThemeStyle } from '@mozabes/ygg-ui';

const theme = defineTheme({ accent: '#0f9d76', radius: '0.75rem', font: '"Inter", sans-serif', density: 0.9 });

<ThemeStyle theme={theme} />; // once, at the root; or write theme.css to a file
```

For full control, import `@mozabes/ygg-ui/styles` and then one stylesheet of your own that
overrides `--ygg-*` at `:root` (role ramps such as `--ygg-color-primary-*`, the chrome groups,
fonts, radii). Derived values are emitted as `var()`/`color-mix()` over other tokens, so the
override reaches everything. That includes the status tints, which name the palette steps they
picked rather than baking in colours.

Where a theme needs more than colour (a gradient, a glow, a weight), optional component tokens
override single components and fall back to the normal tokens when unset:
`--ygg-body-background`, `--ygg-button-{primary,success,warning,danger}-*`,
`--ygg-button-font-weight`, `--ygg-button-border-radius`, `--ygg-font-display` (headings), `--ygg-card-{background,shadow,body-padding,border-color,border-width,border-radius}`
and `--ygg-tabs-{active-color,pill-background,pill-active-background,pill-active-shadow}`.
The Theming story (`src/stories/Theming.stories.tsx`) is the worked example; the full table
is in `CLAUDE.md`.

## Development

Uses Yarn 4 with a regular `node_modules` (see `.yarnrc.yml`).

```bash
yarn install
yarn storybook        # http://localhost:6006
yarn site             # the showcase site, http://localhost:5192/
yarn typecheck
yarn lint
yarn test             # every story as a test in both themes, then the ygg-ui command and bundle sizes (needs yarn build)
yarn test:site        # the built site in a browser: styles present, no accessibility violations (needs yarn build-site)
yarn vitest run       # only the stories, in the dark theme
yarn build            # tokens:build, then dist/ and the agent references
yarn build-site       # runs yarn build, then the site
```

Component layout: `src/components/<name>/<Name>.tsx` + `<Name>.module.css` + `<Name>.stories.tsx`.
The showcase site is `site/`; it is built from the library's own source. The `ygg-ui` command is
`bin/`, and `examples/` holds the compiled examples, recipes and page shapes. Shared machinery lives in `src/internal/` (overlays, field shell, roving focus, icons) and
`src/hooks/`.

## License

MIT
