/**
 * Shape of an Omarchy `colors.toml` (~/.config/omarchy/<name>/theme/colors.toml). This is the
 * theme *contract* — the same 16-color-plus-accent data Omarchy hands to alacritty, waybar,
 * hyprland, etc. Any file in this shape becomes a full ygg-ui theme via `scripts/build-theme.ts`.
 */
export interface OmarchySource {
  /** `.ygg-theme-<slug>` */
  slug: string;
  accent: string;
  cursor: string;
  foreground: string;
  background: string;
  selection_foreground: string;
  selection_background: string;
  color0: string;
  color1: string;
  color2: string;
  color3: string;
  color4: string;
  color5: string;
  color6: string;
  color7: string;
  color8: string;
  color9: string;
  color10: string;
  color11: string;
  color12: string;
  color13: string;
  color14: string;
  color15: string;
}
