# ygg-ui

A React component library with no dependencies beyond React. About 100 components, a generated
design-token system, and themes (dark, light, and your live Omarchy desktop theme).

```bash
npm install @mozabes/ygg-ui
```

**Storybook:** https://mozabes.github.io/ygg-ui/ · **Component index:** [COMPONENTS.md](COMPONENTS.md)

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

## Setup

Import the stylesheet once at your app root. It carries the cascade-layer order, every token,
all themes and the component styles.

```ts
import '@mozabes/ygg-ui/styles';
```

Dark is the default. Switch theme with a class on `<html>` or `<body>`:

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
- `ref` and the remaining native props go on its main element. For form controls that is the
  native control, so `ref.current.focus()`, `name`, `autoComplete`, `onBlur` and friends work as
  they would on a bare `<input>`.
- Form controls share `label`, `helpText`, `error` and `required`, and `size` is
  `small | medium | large` everywhere.
- Floating things take `placement`: `top | bottom | left | right`, each with `-start` / `-end`.
- Open/close state is `open` / `defaultOpen` / `onOpenChange`; values are `value` /
  `defaultValue` / `onChange`.
- Dates are plain `YYYY-MM-DD` strings, so they never carry a time zone.

## Components

| Group | Components |
|---|---|
| Actions | Button, CopyButton, Toggle, ToggleGroup, Toolbar |
| Typography | Heading, Text, Kbd, Blockquote, Prose, Highlight, Code, Link, FormatNumber, FormatDate, RelativeTime, FormatBytes |
| Layout | AppShell, Container, Stack, Grid, AspectRatio, Divider, Splitter, ScrollArea, Collapsible, Card, Affix |
| Forms | Form, FormField, Fieldset, Label, Input, Textarea, Select, Combobox, NumberInput, SearchInput, PasswordInput, PinInput, TagsInput, Checkbox, CheckboxGroup, Radio, RadioGroup, Switch, Range, RangeSlider, Rating, ColorPicker, Calendar, DatePicker, DateRangePicker, FileUpload |
| Data display | Table (+ DateCell, EditableCell, StatusCell, NumberCell, UserCell, ActionsCell), DescriptionList, Stat, Timeline, TreeView, Badge, Tag, Avatar, AvatarGroup, Progress (bar and ring), VirtualList, InfiniteScroll |
| Media | Image, Lightbox, Carousel, MediaPlayer (audio + video) |
| Feedback | Alert, AlertDialog, Banner, Callout, Toast, Spinner, Skeleton, EmptyState, ErrorState |
| Overlays | Dialog, Drawer, Sheet, Popover, Tooltip, HoverCard, Dropdown, Menu (+ submenus, checkable items), ContextMenu, CommandPalette, Tour |
| Navigation | Navbar, Sidebar, NavigationMenu, Menubar, Breadcrumb, Tabs, VerticalTabs, Pagination, Stepper, Accordion, Details, TableOfContents, Dock, BackToTop |
| Utility | VisuallyHidden, FocusTrap, ThemeToggle |

Every component has Storybook stories; run `yarn storybook` to browse them.

## Hooks

`useControllableState`, `useDisclosure`, `useMediaQuery`, `usePrefersReducedMotion`,
`useLocalStorage`, `useClickOutside`, `useEventListener`, `useHotkeys`
(`useHotkeys({ 'mod+k': open })`, where `mod` is ⌘ on Apple platforms and Ctrl elsewhere).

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
`surface-*`, `body-*`, `text-{strong,muted,faint,accent}`.

## Theming

Themes are generated from TypeScript sources by `yarn tokens:build`:
`tokens/source/themes/{dark,light}.ts`, plus Omarchy themes derived from terminal palettes. On a
machine running Omarchy, the build also mirrors the current desktop theme into
`ygg-theme-omarchy-current`.

To theme an app, import `@mozabes/ygg-ui/styles` and then one stylesheet of your own that
overrides `--ygg-*` at `:root` (role ramps such as `--ygg-color-primary-*`, the chrome groups,
fonts, radii). Derived values are emitted as `var()`/`color-mix()` over other tokens, so the
override reaches everything. That includes the status tints, which name the palette steps they
picked rather than baking in colours.

Where a theme needs more than colour (a gradient, a glow, a weight), optional component tokens
override single components and fall back to the normal tokens when unset:
`--ygg-body-background`, `--ygg-button-{primary,success,warning,danger}-*`,
`--ygg-button-font-weight`, `--ygg-button-border-radius`, `--ygg-card-{background,shadow,body-padding}`
and `--ygg-tabs-{active-color,pill-background,pill-active-background,pill-active-shadow}`.
The Theming story (`src/stories/Theming.stories.tsx`) is the worked example; the full table
is in `CLAUDE.md`.

## Development

Uses Yarn 4 with a regular `node_modules` (see `.yarnrc.yml`).

```bash
yarn install
yarn storybook        # http://localhost:6006
yarn typecheck
yarn vitest run       # every story as a test, in headless Chromium
yarn build            # tokens:build, then dist/
```

Component layout: `src/components/<name>/<Name>.tsx` + `<Name>.module.css` + `<Name>.stories.tsx`.
Shared machinery lives in `src/internal/` (overlays, field shell, roving focus, icons) and
`src/hooks/`.

## License

MIT
