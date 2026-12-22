// As many equal cards as fit, with a heading row that wraps.
import { Button, Card, Grid, Heading, Stack, Text } from '@mozabes/ygg-ui';

const TEAMS = ['Falcons', 'Otters', 'Herons', 'Terns', 'Seals'];

export function CardGrid() {
  return (
    <Stack gap="xLarge">
      <Stack direction="row" justify="between" align="center" wrap>
        <Heading level={2} size="large">Teams</Heading>
        <Button variant="primary">Add team</Button>
      </Stack>
      <Grid minColumnWidth="12rem">
        {TEAMS.map((team) => (
          <Card key={team} header={team}>
            <Text tone="muted">Spring season</Text>
          </Card>
        ))}
      </Grid>
    </Stack>
  );
}
