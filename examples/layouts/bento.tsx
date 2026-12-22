// Cards of different sizes on one grid. Under 40rem of screen they stack.
import { Card, Grid, GridItem, Stat } from '@mozabes/ygg-ui';

export function Bento() {
  return (
    <Grid columns={4} collapse>
      <GridItem span={2} rowSpan={2}>
        <Card fill header="Next game">Falcons v Otters, Saturday at 10:30 on North 2.</Card>
      </GridItem>
      <GridItem span={2}>
        <Card><Stat label="Won" value={8} /></Card>
      </GridItem>
      <GridItem>
        <Card><Stat label="Drawn" value={2} /></Card>
      </GridItem>
      <GridItem>
        <Card><Stat label="Lost" value={1} /></Card>
      </GridItem>
    </Grid>
  );
}
