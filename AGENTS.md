# ygg-ui: guide for agents

`@mozabes/ygg-ui` is a React 19+ component library with no other runtime dependency. If you are
building an app with it, read this. If you are changing the library itself, read `CLAUDE.md` in the
repository.

## The loop

The package installs a `ygg-ui` command. Run it with `npx --no-install` (or `yarn`).

| Step | Command |
|---|---|
| Find a component | `ygg-ui search <what you're building>`, or `ygg-ui docs` for all of them |
| Learn its API | `ygg-ui docs Table Dialog` — props, defaults, types and a compiled example |
| Start a screen | `ygg-ui recipe` — sign-in, list, settings, dashboard |
| Lay it out | `ygg-ui layout` — which piece to use, **what each does on a narrow screen**, the spacing scale, page shapes to copy |
| Find a token | `ygg-ui tokens spacing` — names, dark and light values, and what each component override falls back to |
| Check your work | `tsc --noEmit` (`tsc -b --noEmit` if `tsconfig.json` has `references`, or it checks nothing), then `ygg-ui check` |
| See what is left | `ygg-ui adopt` — how much of the app is on ygg-ui, and which elements still could be |

Read the docs for a component before using it: don't guess props, and don't read the built
JavaScript. `ygg-ui init` writes these steps into a project's `AGENTS.md` / `CLAUDE.md`.

`ygg-ui check` reports props a component doesn't take, and what the type checker can't see: token names that don't exist, controls built by
hand (`<button>`, `<div onClick>`, `role="dialog"`), bare links to app routes, `window.confirm`,
Tailwind classes, and literal colours and sizes in CSS modules and in inline `style` (colours held as
data are fine). Each message names the replacement. A deliberate exception takes a `ygg-allow` comment on that line or the one above.
It reads text, so a clean run does not prove the UI is right: look at it in both themes if you can.

A clean `check` means no mistakes, not that the app uses ygg-ui. `ygg-ui adopt` answers that: it follows each
class into its stylesheet, names the component that already does what the rule does (`Text`, `Stack`,
`Card`, `Row`…) and gives a percentage. Run it before saying a screen or an app has been moved over. They are
suggestions, so it never fails. `ygg-allow` keeps one element as the app's own; `ygg-allow-file` keeps a
whole file, such as a drawing.

In development, components also warn in the console about mistakes the types allow: a dialog with no
name, duplicate keys or option values, a value with no matching option, a bad date, an unreadable
theme colour. Read the console after a change.

## Before writing any UI

1. `ygg-ui search`, or the "Before you build it, check here" table in `COMPONENTS.md`.
2. If something is close, use it and theme it.
3. If it is close but missing a prop, add the prop to ygg-ui. Don't fork or re-create it in the app.
4. Only then write your own, from `Stack`, `Row`, `Grid`, `Container`, `Text` and tokens. For anything
   interactive start from the pieces ygg-ui is made of: `usePopover`, `useRovingFocus`, `FieldShell` with
   `useFieldIds`, `useControllableState`, `mergeRefs`. `ygg-ui docs usePopover FieldShell` has examples.

## Setup

```tsx
import '@mozabes/ygg-ui/styles'; // once, at the app root
```

Providers, at the app root, only for what you use:

- `LinkProvider` — so links and nav items go through your router.
- `ToastProvider` — before calling `useToast()`.
- `ConfirmProvider` — before calling `useConfirm()`.

Linked as a folder (`file:../ygg-ui`) rather than installed from a tarball, ygg-ui's types find
React in ygg-ui's own `node_modules`, and two copies of `@types/react` make router links and
ygg-ui's props disagree. Point the app's `tsconfig.json` at one copy:
`"paths": { "react": ["./node_modules/@types/react"], "react/*": ["./node_modules/@types/react/*"] }`
(paths relative to that tsconfig), and keep one React at runtime (Vite `resolve.dedupe`).

Theme: with no class on `<html>` the page follows the system's light or dark setting (dark if there
is no preference). `ygg-theme-dark` or `ygg-theme-light` pins one.

## Prop conventions

- `className` and `style` go on the outermost element. `ref` and native props go on the main
  element (the native control for form fields).
- State is `value` / `defaultValue` / `onChange`, or `open` / `defaultOpen` / `onOpenChange` (`Popover`,
  `Dropdown`, `Details`, `Sidebar`).
- `Dialog`, `Drawer`, `Tour`, and a closable `Alert` take `open` and `onClose` instead; `AlertDialog` takes `open`,
  `onConfirm`, and `onCancel`. You own `open`: set it to `false` in the callback. `Sheet` and `Collapsible` take
  only `open`, because they never close themselves.
- `size` on controls is `small | medium | large`.
- Text fields, `Select`, `Combobox`, `MultiSelect` and the date and time pickers take `label`, `helpText` and `error`;
  `Switch`, `Checkbox` and `Radio` take `label` and `helpText`. Others differ (a group's `label` is
  not visible): check `ygg-ui docs`.
- `placement` on floating panels (Popover, Dropdown, Tooltip) is `top | bottom | left | right`,
  each with `-start` / `-end`. `Drawer` is `start | end | top | bottom`.
- Dates are `YYYY-MM-DD` strings.

## Styling rules

- No hex colours and no raw `px` / `rem` for spacing, font size or radius. Use `--ygg-*` tokens.
- Colours come from chrome tokens (`--ygg-text-muted`, `--ygg-surface-raised-color`,
  `--ygg-panel-border-color`) or tints (`--ygg-tint-<role>-{background,foreground,border}`), not
  ramp steps, so they survive a theme switch.
- `--ygg-spectrum-{coral,amber,mint,sky,violet}` tell categories apart (families, chart series).
  For status use the `success` / `warning` / `danger` variants instead. For a bright fill under dark
  text use `--ygg-solid-<hue>` with `--ygg-solid-label`, or a component's `hue` prop.
- Don't write `grid-template-columns` or `text-overflow` for the common shapes: use `Grid`, `Row`,
  `StatGroup` and `Text lines={n}`. `Grid minColumnWidth` gives columns that stack on a phone.
- To re-brand, use `defineTheme({ accent, radius, font })` with `<ThemeStyle>`: it writes light and dark and
  keeps text readable. For full control, override tokens in one stylesheet.
- There are no focus rings. Keyboard focus shades the control (`--ygg-focus-wash`), your own buttons and
  links included. Don't add an `outline` or a glow.
- `--ygg-density` scales the height of controls and table rows: `0.85` for a dense tool, `1.15` for touch.

## Part names

Every component names its outer element with `data-slot`: `button`, `page-header`, `simple-table`. Those with
parts worth styling name them too (`tabs-tab`, `card-body`, `input-control`). `Icon` has no name, and `SearchInput`
has the names of `Input`. A component built on another has its own name: `CopyButton` is `copy-button`, not `button`.
The convention is similar to [UI SDK](https://ui-sdk.dev)'s, adopted so agents can look parts up.
To restyle or find a part, select on it, never on a class name (they are hashed) or on DOM nesting.
State is the ARIA or native attribute:

```css
[data-slot='tabs-tab'][aria-selected='true'] { font-weight: var(--ygg-font-weight-bold); }
```

`ygg-ui docs <Name>` lists a component's parts.

## Common mistakes

- Using `window.confirm`: use `AlertDialog` or `useConfirm`.
- Building a custom dropdown for a single choice: use `Select`, or `Combobox` past about 12 options.
- Rendering a bare `<a>` for an app route: use `Link` or `Button href`.
- Putting elements inside `<option>`: option text must be plain.
- Expecting a `Dialog` to reset when reopened: its children stay mounted. Change a `key`.
- Writing your own "required" checks: `Form` does them, and puts the message in the field.
- Looking a `Button href` up with `getByRole('button')` in a test: it is a link.
- Setting `accentVars()` on `<html>` with `Object.assign`: use `style.setProperty` per entry.
