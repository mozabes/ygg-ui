import { Button, Row, Text, type RowProps } from '@mozabes/ygg-ui';

export function Props({ rest, go }: { rest: RowProps; go: (r: Array<Row>) => void }) {
  return (
    <>
      <Row actions={<Button size="small">Edit</Button>}>Sam</Row>
      <Button varient="primary">Save</Button>
      <Row title="Sam" />
      <Row {...rest} end={1 > 0 ? 'a' : 'b'} data-x="1" aria-label="Sam" className="x" onClick={() => go([])} key="1" />
      <Text title="All of it">Some of it</Text>
      <Text>{`<Row bogus={1} />`}{show('<Row bogus />')}</Text>
    </>
  );
}
const show = (s: string) => s;
