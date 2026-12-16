import { DragHandle, Row, Stack, Text } from '@mozabes/ygg-ui';

export function Example() {
  // With @dnd-kit: put setNodeRef and the transform on the Row, and {...attributes} {...listeners} on the handle.
  return (
    <Stack gap="small">
      <Row card end={<DragHandle label="Move Dune" />}><Text>Dune</Text></Row>
      <Row card dragging end={<DragHandle label="Move Emma" />}><Text>Emma</Text></Row>
    </Stack>
  );
}
