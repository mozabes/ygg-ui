import { Heading, Stack, Text } from '@mozabes/ygg-ui';

export function Example() {
  return (
    <Stack gap="xSmall">
      <Heading level={2}>Falcons</Heading>
      <Text>Body text.</Text>
      <Text size="small" tone="muted">Small and muted.</Text>
      <Text weight="semibold" lines={1}>One line, with an ellipsis when it is too long.</Text>
    </Stack>
  );
}
