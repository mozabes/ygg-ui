import type { Meta, StoryObj } from '@storybook/react-vite';
import { Form } from './Form';
import { FormField } from './FormField';
import { Input } from '../input/Input';
import { Button } from '../button/Button';

const meta: Meta<typeof Form> = {
  title: 'Components/Form',
  component: Form,
};
export default meta;
type Story = StoryObj<typeof Form>;

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <Form onSubmit={(e) => e.preventDefault()}>
        <FormField label="Name" required>
          <Input />
        </FormField>
        <FormField label="Email" helpText="We never share it.">
          <Input type="email" />
        </FormField>
        <FormField label="Nickname" error="That nickname is taken.">
          <Input />
        </FormField>
        <Button variant="primary" type="submit">
          Submit
        </Button>
      </Form>
    </div>
  ),
};
