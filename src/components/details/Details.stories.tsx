import type { Meta, StoryObj } from '@storybook/react-vite';
import { Details } from './Details';

const meta: Meta<typeof Details> = {
  title: 'Components/Details',
  component: Details,
  argTypes: {
    defaultOpen: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Details>;

export const Default: Story = {
  args: {
    summary: 'Click to expand',
    children: 'This is the expanded content.',
  },
};

export const Open: Story = {
  args: {
    summary: 'Already open',
    defaultOpen: true,
    children: 'This content is visible by default.',
  },
};

export const Disabled: Story = {
  args: {
    summary: 'Cannot expand',
    disabled: true,
    children: 'You should not see this.',
  },
  parameters: {
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
};

export const Multiple: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <Details summary="Section 1">
        Content for section 1.
      </Details>
      <Details summary="Section 2">
        Content for section 2.
      </Details>
      <Details summary="Section 3">
        Content for section 3.
      </Details>
    </div>
  ),
};

export const WithRichContent: Story = {
  args: {
    summary: 'More information',
    children: (
      <div>
        <p style={{ marginBottom: '0.5rem' }}>
          This details element can contain any rich content including lists, code, and other components.
        </p>
        <ul style={{ paddingLeft: '1.25rem', margin: 0 }}>
          <li>Item one</li>
          <li>Item two</li>
          <li>Item three</li>
        </ul>
      </div>
    ),
  },
};
