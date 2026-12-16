import { Button, Heading, Image, MediaHeader, Text } from '@mozabes/ygg-ui';

export function Example() {
  return (
    <MediaHeader image={<Image src="/covers/tides.jpg" alt="" ratio={1} width="100%" rounded />} imageWidth="13rem">
      <Heading level={1}>Tides</Heading>
      <Text tone="muted">Ana Kim, 2019</Text>
      <Button variant="primary">Play</Button>
    </MediaHeader>
  );
}
