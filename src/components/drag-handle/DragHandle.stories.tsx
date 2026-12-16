import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { DragHandle } from './DragHandle';
import { Row } from '../row/Row';
import { Stack } from '../stack/Stack';
import { Text } from '../typography/Typography';

const meta: Meta<typeof DragHandle> = { title: 'Components/DragHandle', component: DragHandle };
export default meta;
type Story = StoryObj<typeof DragHandle>;

export const Default: Story = {
  render: () => (
    <Stack gap="small">
      <Row card end={<DragHandle label="Move Dune" />}><Text>Dune</Text></Row>
      <Row card dragging end={<DragHandle label="Move Emma" />}><Text>Emma, being dragged</Text></Row>
      <Row card movable><Text>Pick this one up anywhere</Text></Row>
    </Stack>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('button', { name: 'Move Dune' })).toBeVisible();
    await expect(canvasElement.querySelectorAll('[data-dragging]')).toHaveLength(1);
    const lifted = canvasElement.querySelector('[data-dragging]')!;
    await expect(getComputedStyle(lifted).zIndex).toBe('1');
    await expect(getComputedStyle(canvas.getByText('Pick this one up anywhere').closest('[class*="movable"]')!).cursor).toBe('grab');
  },
};

const onPointerDown = fn();
export const TestListeners: Story = {
  name: 'Test: Takes a drag library’s listeners',
  render: () => <DragHandle label="Move" onPointerDown={onPointerDown} aria-roledescription="sortable" />,
  play: async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole('button', { name: 'Move' });
    await userEvent.pointer({ target: handle, keys: '[MouseLeft]' });
    await expect(onPointerDown).toHaveBeenCalled();
    await expect(handle).toHaveAttribute('aria-roledescription', 'sortable');
  },
};
