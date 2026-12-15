import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { VerticalTabs } from './VerticalTabs';

const meta: Meta<typeof VerticalTabs> = {
  title: 'Components/VerticalTabs',
  component: VerticalTabs,
};
export default meta;
type Story = StoryObj<typeof VerticalTabs>;

const ITEMS = [
  { value: 'general', label: 'General', panel: <p>General settings for the workspace.</p> },
  { value: 'members', label: 'Members', panel: <p>Invite and manage members.</p> },
  { value: 'billing', label: 'Billing', panel: <p>Plan, invoices and payment method.</p> },
  { value: 'archived', label: 'Archived', disabled: true, panel: <p>Nothing here.</p> },
];

function Demo() {
  const [value, setValue] = useState('general');
  return <VerticalTabs items={ITEMS} value={value} onChange={setValue} />;
}

export const Default: Story = { render: () => <Demo /> };

export const TestKeyboard: Story = {
  name: 'Test: Keyboard',
  render: () => <VerticalTabs items={[{ ...ITEMS[3] }, ...ITEMS.slice(0, 3)]} />,
  play: async ({ canvas }) => {
    // The first tab is disabled, so the next one starts open.
    expect(canvas.getByRole('tabpanel', { name: 'General' })).toBeInTheDocument();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(canvas.getByRole('tab', { name: 'Members' })).toHaveFocus();
    expect(canvas.getByRole('tabpanel')).toHaveTextContent('Invite and manage members.');
    await userEvent.keyboard('{End}');
    expect(canvas.getByRole('tab', { name: 'Billing' })).toHaveAttribute('aria-selected', 'true');
  },
};
