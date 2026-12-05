import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusTrap } from './FocusTrap';
import { Button } from '../button/Button';
import { Input } from '../input/Input';

const meta: Meta<typeof FocusTrap> = {
  title: 'Components/FocusTrap',
  component: FocusTrap,
  argTypes: {
    active: { control: 'boolean' },
    autoFocus: { control: 'boolean' },
    restoreFocus: { control: 'boolean' },
  },
};
export default meta;
type Story = StoryObj<typeof FocusTrap>;

export const Default: Story = {
  // autoFocus off so the story doesn't steal focus from the Storybook chrome on load
  args: { active: true, autoFocus: false },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1rem', maxWidth: 360 }}>
      <Button>Outside (Tab should not reach me)</Button>
      <FocusTrap {...args}>
        <div
          style={{
            display: 'grid',
            gap: '0.5rem',
            padding: '1rem',
            border: '1px solid var(--ygg-panel-border-color)',
            borderRadius: '0.25rem',
          }}
        >
          <Input label="First" />
          <Input label="Second" />
          <Button variant="primary">Last</Button>
        </div>
      </FocusTrap>
    </div>
  ),
};
