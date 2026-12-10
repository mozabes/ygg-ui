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
| Find a token | `ygg-ui tokens spacing` |
| Check your work | `tsc --noEmit`, then `ygg-ui check` |

Read the docs for a component before using it: don't guess props, and don't read the built
JavaScript. `ygg-ui init` writes these steps into a project's `AGENTS.md` / `CLAUDE.md`.

`ygg-ui check` reports what the type checker can't: token names that don't exist, controls built by
hand, `window.confirm`, literal colours and sizes in CSS modules, literal colours in inline `style`
(colours held as data are fine). Each message names the
replacement. A deliberate exception takes a `ygg-allow` comment on that line or the one above.
It reads text, so a clean run does not prove the UI is right: look at it in both themes if you can.

## Before writing any UI

1. `ygg-ui search`, or the "Before you build it, check here" table in `COMPONENTS.md`.
2. If something is close, use it and theme it.
3. If it is close but missing a prop, add the prop to ygg-ui. Don't fork or re-create it in the app.
4. Only then write your own, from `Stack`, `Row`, `Grid`, `Container`, `Text` and tokens.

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
- State is `value` / `defaultValue` / `onChange`, or `open` / `defaultOpen` / `onOpenChange`.
- `size` on controls is `small | medium | large`.
- Text fields, `Select`, `Combobox` and the date pickers take `label`, `helpText` and `error`;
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
- To re-brand, override tokens in one stylesheet, or use `accentVars('#hex')`.

## Part names

Some components name their parts with `data-slot`: `Tabs`, `Dialog`, `AlertDialog`, `Drawer` and `Select` so far.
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
- Setting `accentVars()` on `<html>` with `Object.assign`: use `style.setProperty` per entry.
