import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToggleGroup } from './ToggleGroup';

const meta: Meta<typeof ToggleGroup> = {
  title: 'Components/ToggleGroup',
  component: ToggleGroup,
};
export default meta;
type Story = StoryObj<typeof ToggleGroup>;

const ALIGN = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
];

function Single() {
  const [value, setValue] = useState('center');
  return <ToggleGroup type="single" options={ALIGN} value={value} onChange={setValue} />;
}

function Multiple() {
  const [value, setValue] = useState<string[]>(['bold']);
  return (
    <ToggleGroup
      type="multiple"
      options={[
        { value: 'bold', label: 'Bold' },
        { value: 'italic', label: 'Italic' },
        { value: 'underline', label: 'Underline' },
      ]}
      value={value}
      onChange={setValue}
    />
  );
}

export const SingleSelect: Story = { render: () => <Single /> };
export const MultipleSelect: Story = { render: () => <Multiple /> };

/** Per-option `tone` colours the pressed state; `fill` gives equal-width, full-row buttons. */
export const TonesAndFill: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <ToggleGroup
        fill
        size="large"
        aria-label="RSVP"
        options={[
          { value: 'yes', label: 'Going', tone: 'success' },
          { value: 'maybe', label: 'Maybe', tone: 'warning' },
          { value: 'no', label: 'Can’t go', tone: 'danger' },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const going = canvas.getByRole('button', { name: 'Going' });
    await userEvent.click(going);
    await expect(going).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Can’t go' }));
    await expect(going).toHaveAttribute('aria-pressed', 'false');
  },
};

export const AllTones: Story = {
  render: () => (
    <ToggleGroup
      type="multiple"
      aria-label="Tones"
      defaultValue={['primary', 'success', 'warning', 'danger', 'neutral']}
      options={(['primary', 'success', 'warning', 'danger', 'neutral'] as const).map((t) => ({ value: t, label: t, tone: t }))}
    />
  ),
};
