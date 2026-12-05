import { clampChroma, converter, formatHex, wcagContrast } from 'culori';

import type { ChromeTokens, ColorRampLike, RoleTints, SemanticColors } from './theme-types';

/**
 * Derives the per-role tint triples (the tinted status surfaces used by Alert, Badge, Tag,
 * Toast, Callout, Banner and Table's status badges) from a theme's own ramps and page colour.
 *
 * These components used to hardcode the pair `<role>-950` background + `<role>-300` text,
 * which is a *dark-theme formula*: on a light theme it renders a dark box on a white page.
 * The readable pair inverts with the theme, so it cannot be one fixed pair of ramp steps.
 *
 * Nor can it be a fixed pair *per theme mode*. The Omarchy themes build their ramps from
 * arbitrary terminal ANSI colours with `generateRamp()`, and a bright ANSI green produces a
 * `950` that simply isn't dark enough — picking steps `950`/`300` there yielded 2.87:1. So:
 *
 *   background — mixed from the role colour into the theme's own page colour, which is dark
 *                on a dark theme and light on a light one by construction.
 *   foreground — the first ramp step (walking away from the background) that clears 4.5:1
 *                against that background, so contrast is guaranteed rather than assumed.
 *   border     — the first step that clears 3:1, enough for a non-text accent bar.
 *
 * `neutral` follows the same shape but mixes the theme's muted text colour into the page
 * instead of a role colour, so an untinted status surface still reads as "one step off the
 * page" in every theme.
 */

const toOklch = converter('oklch');

const TEXT_TARGET = 4.5;
const ACCENT_TARGET = 3;

/** Ramp steps ordered light → dark. */
const LIGHT_TO_DARK = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const;

/** Mix `amount` of `color` into `base`, in OKLCH, returning a concrete hex. */
function mix(color: string, base: string, amount: number): string {
  const c = toOklch(color);
  const b = toOklch(base);
  if (!c || !b) return color;
  const lerp = (x: number, y: number) => y + (x - y) * amount;
  return formatHex(
    clampChroma(
      {
        mode: 'oklch',
        l: lerp(c.l, b.l),
        c: lerp(c.c ?? 0, b.c ?? 0),
        // The page colour is usually near-achromatic, so its hue is meaningless — take the
        // role's hue and let chroma alone control how much tint shows.
        h: c.h ?? b.h ?? 0,
      },
      'oklch',
      'rgb',
    ),
  );
}

/** First candidate clearing `target` against `background`; otherwise the highest-contrast one. */
function mostReadable(candidates: string[], background: string, target: number): string {
  let best = candidates[0];
  let bestRatio = -1;
  for (const candidate of candidates) {
    const ratio = wcagContrast(candidate, background);
    if (ratio >= target) return candidate;
    if (ratio > bestRatio) {
      bestRatio = ratio;
      best = candidate;
    }
  }
  return best;
}

export function tintsFromRamps(
  colors: SemanticColors,
  mode: 'dark' | 'light',
  chrome: Pick<ChromeTokens, 'surface' | 'text' | 'body'>,
): RoleTints {
  const page = chrome.body.backgroundColor;
  // Walk the ramp outward *starting from the end nearest the tinted background*, so the first
  // step that clears the threshold is the gentlest readable one. Starting from the far end
  // instead would always return step 50 on dark — technically passing, at a glaring 14:1.
  const order = mode === 'dark' ? [...LIGHT_TO_DARK].reverse() : [...LIGHT_TO_DARK];
  // Text never starts dimmer than the vivid band (400 on dark, 600 on light). Luminous hues
  // (yellow, green) clear 4.5:1 at muddy steps like 600 on dark, which reads as olive rather
  // than as the role colour.
  const vivid = mode === 'dark' ? '400' : '600';
  const textOrder = order.slice(order.indexOf(vivid as (typeof order)[number]));

  const role = (ramp: ColorRampLike) => {
    // 18% keeps the surface clearly tinted while staying anchored to the page, which is what
    // guarantees a light step can reach 4.5:1 on dark and a dark step can on light.
    const background = mix(ramp['500'], page, 0.18);
    const steps = order.map((s) => ramp[s]);
    return {
      background,
      foreground: mostReadable(textOrder.map((s) => ramp[s]), background, TEXT_TARGET),
      border: mostReadable(steps, background, ACCENT_TARGET),
    };
  };

  // Anchored to the page like the roles above, rather than taken straight from
  // `surface.raisedColor`: on an Omarchy theme that raised colour is a mid slate (ANSI
  // color8) which no body-text colour clears 4.5:1 against.
  const neutralBackground = mix(chrome.text.muted, page, 0.16);
  return {
    primary: role(colors.primary),
    success: role(colors.success),
    warning: role(colors.warning),
    danger: role(colors.danger),
    info: role(colors.info),
    neutral: {
      background: neutralBackground,
      foreground: mostReadable(
        [chrome.text.muted, chrome.body.color, chrome.text.strong],
        neutralBackground,
        TEXT_TARGET,
      ),
      border: mostReadable(
        [chrome.text.faint, chrome.text.muted, chrome.body.color],
        neutralBackground,
        ACCENT_TARGET,
      ),
    },
  };
}

const ROLES = ['primary', 'success', 'warning', 'danger', 'info'] as const;

/**
 * The tints as CSS that *refers* to the theme's own variables instead of baking in colours.
 *
 * `tintsFromRamps` still does the contrast walk; this only names what it picked. The chosen
 * foreground/border become `var(--ygg-color-<role>-<step>)` and the background becomes a
 * `color-mix()` against the page colour. An app that themes ygg-ui with a single stylesheet
 * (overriding `--ygg-color-primary-*` and the chrome tokens) then gets matching tints for
 * free, instead of every status surface keeping the default theme's hue. Contrast holds as
 * long as the override keeps the ramp's light→dark shape, which is the theme author's job.
 */
export function tintVars(
  tints: RoleTints,
  colors: SemanticColors,
  chrome: Pick<ChromeTokens, 'text' | 'body'>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const role of ROLES) {
    const ramp = colors[role];
    const ref = (value: string) => {
      const step = LIGHT_TO_DARK.find((s) => ramp[s] === value);
      return step ? `var(--ygg-color-${role}-${step})` : value;
    };
    out[`tint-${role}-background`] = `color-mix(in oklch, var(--ygg-color-${role}-500) 18%, var(--ygg-body-background-color))`;
    out[`tint-${role}-foreground`] = ref(tints[role].foreground);
    out[`tint-${role}-border`] = ref(tints[role].border);
  }
  const named: [string, string][] = [
    [chrome.text.faint, 'var(--ygg-text-faint)'],
    [chrome.text.muted, 'var(--ygg-text-muted)'],
    [chrome.body.color, 'var(--ygg-body-color)'],
    [chrome.text.strong, 'var(--ygg-text-strong)'],
  ];
  const textRef = (value: string) => named.find(([v]) => v === value)?.[1] ?? value;
  out['tint-neutral-background'] = 'color-mix(in oklch, var(--ygg-text-muted) 16%, var(--ygg-body-background-color))';
  out['tint-neutral-foreground'] = textRef(tints.neutral.foreground);
  out['tint-neutral-border'] = textRef(tints.neutral.border);
  return out;
}
