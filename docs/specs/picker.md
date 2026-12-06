# Spec: `Picker` — a styled single-select

Status: **superseded by an upgrade to `Select`** (decision 2026-12-06). `appearance: base-select`
(Chrome 135+, Safari 27+) lets the native select's open list be themed, which gives keyboard,
typeahead, form value, validation, touch behaviour and viewport placement for free. Built as:
themed `::picker(select)` in `Select.module.css` (fine pointer only), `variant="button"`, `inline`.
Not built: `Picker`, option descriptions/icons (React 19 warns on elements in `<option>`), a bottom
sheet on touch (the OS picker is better there). Revisit only if Firefox parity or rich options
become requirements. The original proposal follows. Origin: Huddle. Its season switcher had to be rebuilt by hand
(`huddle/apps/web/src/components/SeasonSelect.tsx`) from `Dropdown` + `Menu` because the native
`Select` cannot be themed (its open list is drawn by the browser) and looked wrong next to the rest
of the UI.

## Problem

- `Select` is a native `<select>`. Great for forms and mobile, but the closed control is the only
  part we can style. The open list ignores tokens, fonts, dark mode and the chunky borders themes use.
- Building it from `Dropdown` + `Menu` works but gives menu semantics (`role=menu`), no typeahead,
  no form value, no label/help/error, and every app re-solves sizing and the chevron.

## Decision

Add a new component, `Picker`. Keep `Select` exactly as it is (native is still the right default for
long forms, and on touch it gives the OS wheel). Document the choice in `COMPONENTS.md`:
"Styled/themed single choice → `Picker`; native, form-heavy, or very long list → `Select`;
type-to-filter → `Combobox`."

Do not add a `native={false}` prop to `Select`: the two have different DOM, events and a11y.

## API

```tsx
<Picker
  label="Season"                 // same FieldShell props as Select: label, helpText, error, required
  value={id}                     // controlled; or defaultValue
  onValueChange={(id) => ...}    // string in, not an event
  placeholder="Choose a season"
  size="medium"                  // ControlSize: small | medium | large, same heights as Input/Select
  variant="field"                // 'field' = looks like an Input; 'button' = compact Button-style trigger
  name="season"                  // renders a hidden <input> so it works in native forms
  disabled
  block                          // fill the width; default is content width with min-width
  options={[{ value, label, description?, prefix?, disabled? }]}   // simple form
>
  {/* or compose: */}
  <PickerOption value="a" prefix={<Icon/>} description="Jan–Jun">Spring 2026</PickerOption>
  <PickerGroup label="2026"> ... </PickerGroup>
</Picker>
```

Rules:
- `options` and children are alternatives; if both are given, children win.
- Trigger shows the selected option's `label` (or `triggerLabel` if given, for a shorter form).
- `PickerOption` children are the label; `description` renders as a second muted line in the list only.
- No multi-select in v1 (that is `TagsInput`/`CheckboxGroup`). Reserve `multiple` for later.
- No search in v1 (that is `Combobox`). If `options.length > 12`, the docs should point to `Combobox`.

## Behaviour

- Built on `usePopover` (`internal/overlay.ts`), so it inherits top-layer, light dismiss, Escape,
  anchor positioning and the **viewport clamp** added after Huddle (a trigger at the right edge of a
  phone must not push the list off-screen). Add a regression story for exactly that.
- List width: at least the trigger width, at most `calc(100vw - 1rem)`. Max height
  `min(20rem, 60dvh)` with `overflow-y: auto`; scroll the selected option into view on open.
- Selected option shows a check. Hover and keyboard-active share one highlight token.
- Touch (`(pointer: coarse)` and narrow width): open as a bottom `Sheet` instead of a popover, rows
  at least 44px tall. This is the main reason to prefer this over rebuilding with `Dropdown`.
- Closing returns focus to the trigger. Selecting closes (single select).

## Accessibility

Use the ARIA 1.2 select-only combobox pattern, the same as native-like pickers:
- Trigger: `<button role="combobox" aria-haspopup="listbox" aria-expanded aria-controls aria-labelledby>`.
- List: `role="listbox"`, options `role="option" aria-selected`, groups `role="group"` with label.
- Keyboard on trigger: Enter/Space/ArrowDown/ArrowUp open; type a letter to jump (typeahead, 500ms
  buffer). In list: Arrow keys move, Home/End, Enter/Space selects, Escape closes, Tab closes and moves on.
- Label association and `aria-describedby`/`aria-invalid` come from `FieldShell`/`useFieldIds`.
- Respect `prefers-reduced-motion` like the other popovers.

## Tokens (theme hooks, all optional, fall back to the existing input tokens)

`--ygg-picker-trigger-background`, `-border-color`, `-border-color-hover`, `-border-width`,
`-font-weight`, `--ygg-picker-list-background`, `-border-color`, `-radius`, `-shadow`,
`--ygg-picker-option-hover-background`, `-active-background`, `-selected-color`,
`--ygg-picker-option-height`. The trigger must use the same `--ygg-input-*` tokens as `Input` by
default so an app that themes inputs gets a matching picker for free. (Huddle had to scope
`--ygg-input-border-width` by hand; that should not be needed.)

## Files

```
src/components/picker/Picker.tsx          Picker, PickerOption, PickerGroup
src/components/picker/Picker.module.css   @layer ygg.base / ygg.state like siblings
src/components/picker/Picker.stories.tsx  default, sizes, field variant, groups, descriptions,
                                          disabled, error, controlled, right-edge on a 360px frame,
                                          long list scroll, dark theme
src/components/picker/Picker.test.tsx     keyboard, typeahead, form value, controlled/uncontrolled
src/ygg.ts                                export
COMPONENTS.md                             table row + the choice rule above
```

## Acceptance

- Replaces Huddle's `SeasonSelect` internals with no visual regression (keep its wrapper component).
- Works inside a `Dialog` and a `Drawer` (nested top layer).
- Passes axe in stories; full keyboard path works with no mouse.
- At 360px a picker whose trigger is at the right edge opens fully on screen (or as a sheet).
- Dark and light themes both read correctly using only tokens.
