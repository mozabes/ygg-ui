import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../components/button/Button';
import { Row, RowList } from '../components/row/Row';
import { Stack } from '../components/stack/Stack';
import { Text } from '../components/typography/Typography';

const HUES = ['coral', 'amber', 'mint', 'sky', 'violet'] as const;

/**
 * Five hues for telling categories apart: component families, chart series, calendars. For status,
 * use the `success` / `warning` / `danger` variants instead.
 */
const meta: Meta = { title: 'Foundations/Spectrum' };
export default meta;

export const Hues: StoryObj = {
  render: () => (
    <RowList style={{ minWidth: '20rem' }}>
      {HUES.map((hue) => (
        <Row
          key={hue}
          start={<span style={{ display: 'block', width: '2rem', height: '2rem', borderRadius: 'var(--ygg-border-radius-large)', background: `var(--ygg-spectrum-${hue})` }} />}
        >
          <Text weight="semibold">{hue}</Text>
          <Text size="small" tone="muted" mono>{`--ygg-spectrum-${hue}`}</Text>
        </Row>
      ))}
    </RowList>
  ),
};

/** Filled controls read `--ygg-fill-*`, and a nested theme keeps its own status tints. */
export const FillsAndNestedThemes: StoryObj = {
  render: () => (
    <Stack className="ygg-theme-light" padding="medium">
      <div className="ygg-theme-dark ygg-accent" data-testid="nested">
        <Button variant="primary">Chalk on charcoal</Button>
      </div>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(getComputedStyle(canvas.getByRole('button')).backgroundColor).toBe('rgb(244, 244, 246)');
    // The dark panel inside the light page picks its tint text from the dark theme (step 400).
    const nested = getComputedStyle(canvas.getByTestId('nested'));
    expect(nested.getPropertyValue('--ygg-tint-success-foreground').trim().toLowerCase()).toBe(
      nested.getPropertyValue('--ygg-color-success-400').trim().toLowerCase(),
    );
  },
};
