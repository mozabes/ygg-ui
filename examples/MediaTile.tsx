import { Grid, MediaTile } from '@mozabes/ygg-ui';

export function Example() {
  return (
    <Grid minColumnWidth="9rem" gap="large">
      <MediaTile href="/books/1" src="/covers/tides.jpg" title="Tides" subtitle="Ana Kim" />
      {/* No cover: the title stands in for it. */}
      <MediaTile href="/books/2" src={null} title="Northern Lights" subtitle="Mo Sato" />
    </Grid>
  );
}
