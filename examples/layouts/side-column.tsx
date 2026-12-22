// A list with filters beside it. On screens up to 60rem the filters go above.
import { Card, Checkbox, Grid, Heading, Row, RowList, Stack } from '@mozabes/ygg-ui';

export function SideColumn() {
  return (
    <Grid aside="start" asideWidth="14rem" gap="2xLarge">
      <Stack as="aside" gap="small" aria-label="Filters">
        <Heading level={2} size="medium">Show</Heading>
        <Checkbox label="Home games" defaultChecked />
        <Checkbox label="Away games" defaultChecked />
      </Stack>
      <Card padded={false}>
        <RowList>
          <Row end="Sat 10:30">Falcons v Otters</Row>
          <Row end="Sun 09:00">Herons v Falcons</Row>
          <Row end="Sat 11:15">Falcons v Terns</Row>
        </RowList>
      </Card>
    </Grid>
  );
}
