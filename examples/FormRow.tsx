import { FormRow, Input } from '@mozabes/ygg-ui';

export function Example() {
  return (
    <FormRow>
      <Input label="First name" name="first" />
      <Input label="Last name" name="last" />
    </FormRow>
  );
}
