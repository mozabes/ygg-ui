// One thing in the middle of the screen, with a logo above and fine print below.
import { Button, Container, Cover, Heading, Stack, Text } from '@mozabes/ygg-ui';

export function CenteredScreen() {
  return (
    <Cover top={<Text weight="bold">Falcons</Text>} bottom={<Text size="small" tone="muted">Questions? Ask the coach.</Text>}>
      <Container size="xSmall">
        <Stack gap="large">
          <Heading level={1} size="xLarge">You’re in</Heading>
          <Text>Your place on the team is saved. Training is on Tuesday.</Text>
          <Button variant="primary">See the schedule</Button>
        </Stack>
      </Container>
    </Cover>
  );
}
