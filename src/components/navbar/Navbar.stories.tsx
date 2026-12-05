import type { Meta, StoryObj } from '@storybook/react-vite';
import { Navbar } from './Navbar';
import { Link } from '../link/Link';
import { Button } from '../button/Button';

const meta: Meta<typeof Navbar> = {
  title: 'Components/Navbar',
  component: Navbar,
  argTypes: { sticky: { control: 'boolean' } },
};
export default meta;
type Story = StoryObj<typeof Navbar>;

export const Default: Story = {
  render: (args) => (
    <Navbar
      {...args}
      brand="Yggdrasil"
      actions={
        <Button size="small" variant="primary">
          Sign in
        </Button>
      }
    >
      <Link href="#">Overview</Link>
      <Link href="#">Components</Link>
      <Link href="#">Tokens</Link>
    </Navbar>
  ),
};
