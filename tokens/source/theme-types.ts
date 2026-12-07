import type { ColorRamp } from './primitives';

/** Any 50-950 ramp, however it was produced (hand-authored or `generateRamp()`). */
export type ColorRampLike = ColorRamp;

export interface SemanticColors {
  primary: ColorRamp;
  success: ColorRamp;
  warning: ColorRamp;
  danger: ColorRamp;
  info: ColorRamp;
  neutral: ColorRamp;
}

/** Five hues for telling categories apart (component families, chart series). Not status colours. */
export interface Spectrum {
  coral: string;
  amber: string;
  mint: string;
  sky: string;
  violet: string;
}

/**
 * Which ramp steps paint a filled control (primary button, checked switch, pressed toggle).
 * Steps rather than colours, so overriding a ramp re-colours the fills with it.
 */
export interface FillSteps {
  rest: keyof ColorRamp;
  hover: keyof ColorRamp;
  active: keyof ColorRamp;
  label: keyof ColorRamp;
}

export interface ChromeTokens {
  shadow: {
    xSmall: string;
    small: string;
    medium: string;
    large: string;
    xLarge: string;
  };
  panel: {
    backgroundColor: string;
    borderColor: string;
    borderWidth: string;
  };
  surface: {
    baseColor: string;
    /** One step above `baseColor` — cards/tiles that need to lift off the page. */
    raisedColor: string;
    /**
     * One step further from the page than `raisedColor`. Each theme moves it in its own
     * direction (lighter on dark, darker on light), which is what lets a hover state be
     * written once instead of per-theme.
     */
    raisedColorHover: string;
    overlayColor: string;
    /** Hairline between raised surfaces; quieter than `panel.borderColor`. */
    borderSoftColor: string;
  };
  /** Color-only parts of the former `input` token group (sizing lives in scales.ts). */
  inputColor: {
    backgroundColor: string;
    backgroundColorHover: string;
    backgroundColorFocus: string;
    borderColor: string;
    borderColorHover: string;
    borderColorFocus: string;
    color: string;
    colorHover: string;
    colorFocus: string;
    placeholderColor: string;
    filledBackgroundColor: string;
    filledBackgroundColorHover: string;
    focusRingColor: string;
    focusRingOffset: string;
    labelColor: string;
    helpTextColor: string;
  };
  body: {
    backgroundColor: string;
    color: string;
  };
  /** De-emphasised body text. `body.color` is the primary level. */
  text: {
    /**
     * Emphasised text — headings, active nav items, hovered menu rows. One step *stronger*
     * than `body.color`, so on dark it is lighter and on light it is darker.
     */
    strong: string;
    muted: string;
    faint: string;
    /**
     * Accent-coloured text and links, chosen to stay readable on `body.backgroundColor`.
     * Not a ramp step: on a dark theme the readable accent is a light step and on a light
     * theme it is a dark one, so only the theme can pick it.
     */
    accent: string;
  };
}

/**
 * A tinted status surface for one semantic role — the Alert/Badge/Tag/Toast/Callout family.
 * See `tokens/source/tints.ts` for why these are per-theme rather than fixed ramp steps.
 */
export interface RoleTint {
  background: string;
  /** Text and icon colour, readable on `background`. */
  foreground: string;
  /** Accent bar or hairline on the same surface. */
  border: string;
}

export type RoleTints = Record<keyof SemanticColors, RoleTint>;

/** A fully-resolved theme, ready to emit as CSS custom properties. */
export interface ThemeSource extends ChromeTokens {
  /** Theme class suffix: `.ygg-theme-<name>`. */
  name: string;
  /**
   * Emitted as the real `color-scheme` property, not a custom property. Without it the browser
   * keeps its light UA defaults for scrollbars, form controls and the canvas behind the page,
   * so a dark theme renders dark text on a light UA background.
   */
  colorScheme: 'dark' | 'light';
  semanticColors: SemanticColors;
  tints: RoleTints;
  fill: FillSteps;
  /** Roles whose filled controls need different steps from `fill`. */
  fillByRole?: Partial<Record<'primary' | 'success' | 'warning' | 'danger', FillSteps>>;
  spectrum: Spectrum;
  /** The spectrum bright enough to fill a surface under `label`, which reads on every one of them. */
  solid: Spectrum & { label: string };
}
