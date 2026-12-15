import React, { useEffect } from 'react';
import type { Preview, Decorator } from '@storybook/react-vite';
// Only the real consumer entry point (`ygg-ui/styles`). Importing the legacy
// src/themes/*.css alongside it made Storybook render a blend of generated + StyleX-era
// tokens that no consumer ever gets — including a Jost font override.
import '../src/index.css';
import './storybook.css';
import { yggStorybookTheme } from './theme';

const THEMES = ['dark', 'light', 'omarchy-tokyo-night', 'omarchy-current'] as const;
const THEME_CLASSES = THEMES.map((t) => `ygg-theme-${t}`);

const withTheme: Decorator = (Story, context) => {
  const theme = (context.globals['theme'] as string) || 'dark';

  useEffect(() => {
    document.body.classList.remove(...THEME_CLASSES);
    document.body.classList.add(`ygg-theme-${theme}`);
    return () => {
      document.body.classList.remove(`ygg-theme-${theme}`);
    };
  }, [theme]);

  return (
    <div className={`ygg-theme-${theme}`}>
      <Story />
    </div>
  );
};

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'dark', title: 'Dark', icon: 'moon' },
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'omarchy-tokyo-night', title: 'Omarchy: Tokyo Night', icon: 'circle' },
          { value: 'omarchy-current', title: 'Omarchy: Current', icon: 'circle' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    // `yarn test:light` runs every story, and its contrast checks, in the light theme.
    theme: (import.meta as { env?: Record<string, string> }).env?.STORYBOOK_THEME ?? 'dark',
  },
  decorators: [withTheme],
  parameters: {
    options: {
      storySort: {
        order: ['Introduction', 'Foundations', 'Design Tokens', 'Components'],
        method: 'alphabetical',
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: 'centered',
    docs: { theme: yggStorybookTheme },
    // axe violations fail the story's test. A story that must break a rule says which and why
    // in its own parameters (e.g. contrast on disabled controls, which WCAG exempts).
    a11y: {
      test: 'error',
    },
  },
};

export default preview;
