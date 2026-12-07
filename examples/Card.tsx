import { Button, Card, Heading, Row, RowList, Stack } from '@mozabes/ygg-ui';

export function Example() {
  return (
    <Card
      header={<Heading level={2} size="large">Next games</Heading>}
      footer={<Stack direction="row" justify="end"><Button size="small">All games</Button></Stack>}
    >
      {/* The card body already pads, so the rows don't. */}
      <RowList>
        <Row padded={false} end="10:00">Otters</Row>
        <Row padded={false} end="12:30">Herons</Row>
      </RowList>
    </Card>
  );
}
