# Design System Roadmap

> **Status (2026-11-28):** written before the move off StyleX. Mentions of StyleX and
> `src/tokens/*.stylex.ts` are historical: styling is CSS Modules in cascade layers, tokens are
> generated from `tokens/source/` (see CLAUDE.md), and overlay enter/exit transitions are done
> with `@starting-style` + `transition-behavior: allow-discrete`. Easing tokens are still open.

## Lovable / Design Tool Sync

### Problem

Lovable generates React + Tailwind + shadcn/ui code. When designers mock in Lovable without constraints, they produce components with hardcoded colors, one-off fonts, and non-system spacing — drift that compounds as the app grows.

### Strategy

**1. Tailwind config as the shared token contract**

Lovable consumes `tailwind.config.js`. Define your palette, type scale, spacing, and border radii there and commit it to every Lovable project. The AI will generate `text-brand-primary` instead of `#a34bff` when those names exist in the config.

```js
// tailwind.config.js (generated from tokens — see below)
module.exports = {
  theme: {
    extend: {
      colors: {
        'neutral-50': 'hsl(240 5% 96%)',
        'primary-500': 'hsl(217 91% 60%)',
        // ...
      },
      transitionDuration: {
        'x-fast': '50ms',
        fast: '150ms',
        medium: '250ms',
        slow: '500ms',
        'x-slow': '1000ms',
      },
    },
  },
};
```

Generate this file from `src/tokens/` so it stays in sync automatically.

**2. Lovable Knowledge base**

Each Lovable project has a **Knowledge** tab for persistent instructions. Paste in:
- Your full color token list with names and values
- Typography scale (font families, size steps)
- Which components exist: "Use `<Button variant="primary">` — do not create new button styles"
- Link to your deployed Storybook

**3. Seed project**

Create one Lovable project named `[company]-seed` with:
- Tailwind config committed
- Your component library imported
- A sample page showing all major components

All feature work forks from this seed, not from blank.

**4. ESLint as the enforcement layer**

An ESLint rule that flags hardcoded hex colors, raw `#...` values in JSX, and hardcoded `px`/`ms` timing values turns design drift from a review judgment call into a CI failure. See [ESLint Setup](#eslint-setup) below.

**5. Storybook as the source of truth**

Deploy Storybook to a static URL (Chromatic already does this). Drop the URL into Lovable's Knowledge so designers can browse real component states before inventing new ones.

### Keeping Tokens in Sync

```
src/tokens/*.stylex.ts   ← single source of truth
       │
       ├─→ dark.css / light.css       (built by StyleX)
       ├─→ tailwind.config.js         (script: scripts/gen-tailwind.ts)
       └─→ Lovable Knowledge paste    (script: scripts/gen-lovable-doc.ts)
```

A small `scripts/gen-tailwind.ts` that imports the token objects and serializes them to a `tailwind.config.js` is the highest-leverage automation here. Run it as part of the build so drift is impossible.

---

## Components: Test Coverage Gaps

All 42 components have Storybook stories. Only **Button** has thorough interaction tests (14 play functions). Every other component has 1–2 play functions that check element presence and a11y — not behavior.

### Priority queue for adding interaction tests

**High — user-facing logic to protect:**

| Component | What to test |
|---|---|
| Accordion | click opens/closes; multiple=false collapses others; keyboard Enter/Space |
| Checkbox | click toggles checked; indeterminate state; disabled blocks click; onChange fires |
| Switch | click toggles; keyboard Space; disabled blocks; onChange fires |
| Radio | click selects; keyboard arrow navigation within group; onChange fires |
| Input | value updates on type; error state shown; disabled blocks input; helpText present |
| Textarea | value updates; error state; disabled blocks; character count if maxLength |
| Select | click opens dropdown; option selection fires onChange; keyboard navigation |
| Combobox | type filters options; selection; keyboard Up/Down/Enter/Escape; clear |
| Tabs | click switches panel; ArrowLeft/Right keyboard nav; disabled tab blocked |
| Pagination | page changes on click; first/last/prev/next work; disabled states |
| Range | drag updates value; min/max respected; step respected |
| Rating | click sets value; hover preview; keyboard |

**Medium — overlay lifecycle:**

| Component | What to test |
|---|---|
| Dialog | opens; Escape closes; overlay click closes; focus trapped |
| Drawer | opens; Escape closes; overlay click closes |
| Tooltip | shows on hover; hides on mouse leave; shows on focus |
| Dropdown | opens on trigger click; closes on outside click; item click fires |
| Popover | opens/closes; outside click closes |
| ContextMenu | right-click trigger; item click fires |
| Toast | appears after useToast().show(); auto-dismisses; close button works |
| CommandPalette | opens; search filters; keyboard navigation; Escape closes |

**Lower — visual/display components:**

Avatar, Badge, Breadcrumb, Card, Code, Divider, EmptyState, Progress, Skeleton, Spinner, Stepper, Tag — confirm render and key props reflect in DOM.

---

## Animation / Transition Roadmap

### Current state

Most components use `var(--ygg-transition-fast, 150ms)` correctly in their StyleX styles.

**Two exceptions to fix now:**

- `Range.tsx` lines 107, 117 — hardcoded `150ms` inside a raw CSS template string (pseudo-element styles)
- `Stepper.tsx` line 73 — hardcoded `background-color 150ms ease, border-color 150ms ease, color 150ms ease`

Both should use `var(--ygg-transition-fast, 150ms)`.

### Overlay enter/exit animations (biggest gap)

Dialog, Drawer, Dropdown, Popover, Tooltip, Toast, and CommandPalette all use `display: none` toggling — they pop in and out with zero animation. This is the most visible quality gap.

**Recommended approach per component:**

| Component | Enter | Exit | Duration |
|---|---|---|---|
| Dialog | fade in overlay + scale panel 0.95→1 | reverse | `--ygg-transition-medium` (250ms) |
| Drawer start/end | slide in from edge (translateX) | reverse | `--ygg-transition-medium` |
| Drawer top/bottom | slide in from edge (translateY) | reverse | `--ygg-transition-medium` |
| Dropdown / ContextMenu | fade + slide down 4px | reverse | `--ygg-transition-fast` (150ms) |
| Popover | fade + slide toward placement 4px | reverse | `--ygg-transition-fast` |
| Tooltip | fade only | reverse | `--ygg-transition-x-fast` (50ms) |
| Toast | slide in from bottom + fade | fade out | `--ygg-transition-fast` |
| CommandPalette | same as Dialog | reverse | `--ygg-transition-medium` |

**Implementation pattern (CSS-only, no JS):**

Switch from `display: none` to `visibility: hidden + opacity: 0 + pointer-events: none` so CSS transitions can run on both enter and exit. StyleX handles the open/closed state swap.

```tsx
// Instead of:
overlayHidden: { display: 'none' }

// Use:
overlayHidden: {
  opacity: 0,
  visibility: 'hidden',
  pointerEvents: 'none',
},
overlay: {
  opacity: 1,
  visibility: 'visible',
  transition: 'opacity var(--ygg-transition-medium) ease, visibility var(--ygg-transition-medium) ease',
},
```

The `visibility` trick ensures hidden elements are not keyboard-focusable while still allowing the opacity transition to run.

### Existing animations to migrate to tokens

These already animate correctly but use hardcoded timing — migrate after fixing Range/Stepper:

- Accordion chevron rotation (currently `var(--ygg-transition-fast)` — already correct ✅)
- Sidebar width collapse (currently `var(--ygg-transition-fast)` ✅)
- Progress bar width (currently `var(--ygg-transition-fast)` ✅)
- Rating star hover (currently `var(--ygg-transition-fast)` ✅)

### Easing tokens (future)

The current token set only has durations. Add easing tokens to `transitions.stylex.ts`:

```ts
export const easing = stylex.defineVars({
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',   // material-style, general
  decelerate: 'cubic-bezier(0, 0, 0.2, 1)',    // elements entering screen
  accelerate: 'cubic-bezier(0.4, 0, 1, 1)',    // elements leaving screen
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // playful, small interactive
});
```

Right now everything uses `ease` (browser default). `decelerate` for panels entering and `accelerate` for panels exiting would feel significantly better.

---

## Missing Components

These are gaps relative to what a typical product app needs from a design system.

### High priority (commonly needed, not easily composed from existing)

| Component | Notes |
|---|---|
| **NumberInput** | Numeric field with +/− stepper buttons. Distinct from Range. |
| **SegmentedControl** | Horizontal radio-as-buttons strip. Common filter/view toggle pattern. |
| **MultiSelect** | Tag-based multiple selection. Different from Combobox's single-select. |
| **FileUpload / Dropzone** | File drag + click area with file list preview. |
| **FormField** | Layout wrapper: label + input + helpText + error in one composable unit. Reduces per-form boilerplate significantly. |
| **OTP / PIN Input** | Segmented digit fields. Common in auth flows. |
| **TimePicker** | Hour/minute selector, standalone and as DatePicker companion. |

### Medium priority

| Component | Notes |
|---|---|
| **ToggleButton / ToggleGroup** | On/off button; grouped exclusive selection. |
| **SplitButton** | Primary action + caret that opens a secondary action menu. |
| **Tree / TreeView** | Hierarchical expandable list with checkboxes optional. |
| **Timeline** | Vertical event list with connectors and status icons. |
| **Stat / KPI Card** | Number + label + trend indicator. Appears in every dashboard. |
| **NavigationMenu** | Horizontal top nav with mega-menu or flyout support. |
| **InfiniteScroll / VirtualList** | Wrapper for long lists with sentinel-based loading. |

### Lower priority / nice to have

| Component | Notes |
|---|---|
| Calendar | Standalone month view separate from DatePicker. |
| Carousel | Touch-swipeable image/card rotator. |
| ResizablePanels | Split-pane layout with draggable divider. |
| DataGrid | Table extension: virtualized rows, resizable/reorderable columns. |
| ColorSwatch | Clickable color chips; complements ColorPicker. |
| KBD | Keyboard shortcut display (`<kbd>`-based). |

---

## ESLint Setup

No ESLint is currently configured. Recommended minimal setup with flat config:

```bash
npm install -D eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser eslint-plugin-react-hooks
```

```js
// eslint.config.js
import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { parser: tsparser },
    plugins: { '@typescript-eslint': tseslint, 'react-hooks': reactHooks },
    rules: {
      ...tseslint.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      // Flag hardcoded hex colors and raw ms timing in JSX/style props
      'no-restricted-syntax': [
        'warn',
        {
          selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]',
          message: 'Use a design token (var(--ygg-...)) instead of a hardcoded hex color.',
        },
        {
          selector: 'Literal[value=/^\\d+ms$/]',
          message: 'Use a transition token (var(--ygg-transition-...)) instead of a hardcoded ms value.',
        },
      ],
    },
  },
];
```

Add to `package.json`:
```json
"lint": "eslint src",
"lint:fix": "eslint src --fix"
```

The `no-restricted-syntax` rules for hex colors and raw `ms` values are the most directly useful for design system enforcement — they make drift a warning in the editor before it reaches review.

---

## Other Suggestions

### 1. Token generation scripts

Write `scripts/gen-tailwind.ts` and `scripts/gen-lovable-doc.ts` that import `src/tokens/` and output a Tailwind config and a plaintext paste-ready Lovable Knowledge document respectively. Add both to the build step so they stay in sync automatically.

### 2. `FormField` as a composability accelerator

Most form usage requires: label + input + helpText + error state. Right now each component takes these individually. A `<FormField>` wrapper that handles the layout, `aria-describedby` wiring, and error display cuts boilerplate in consuming apps dramatically and makes the design system much easier to use correctly.

### 3. Component status in CLAUDE.md / Storybook

Add a status badge per component: `stable` / `beta` / `experimental`. This tells consumers (and Lovable's AI, if it reads your docs) which components are safe to build on and which are still in flux.

### 4. `prefers-reduced-motion` in transition tokens

Add a global CSS rule that zeroes all transition durations when the user has requested reduced motion:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
```

Add this to `src/index.css`. This is a one-line accessibility fix with no component changes needed.

### 5. Chromatic story coverage

Chromatic is configured for the Button stories only. Expand it to all components so visual regressions in any component are caught automatically.

### 6. Publish to npm

The package is at v0.2.0 with a clean build. Publishing to a private registry (or public if intended) would let you install it in Lovable projects directly (`npm install @ygg/ui`) rather than copy-pasting components.

### 7. Theme token documentation

A dedicated "Theme Customization" doc page in Storybook explaining how to override CSS custom properties (e.g., replacing `--ygg-color-primary-500` to rebrand) would make it much easier for new product areas to adopt the library without touching its source.
