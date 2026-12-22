// A shelf that scrolls sideways, out to the edge of the page's gutter.
import { Bleed, Card, Container, Heading, Reel, Stack } from '@mozabes/ygg-ui';

const FILMS = ['Dune', 'Emma', 'Heat', 'Alien', 'Ran', 'Paterson', 'Stalker', 'Amélie'];

export function Shelf() {
  return (
    <Container size="medium">
      <Stack gap="large">
        <Heading level={2} size="large">Recently watched</Heading>
        <Bleed>
          <Reel aria-label="Recently watched" itemWidth="10rem" snap style={{ paddingInline: 'var(--ygg-spacing-medium)' }}>
            {FILMS.map((film) => (
              <Card key={film} header={film}>Seen in May</Card>
            ))}
          </Reel>
        </Bleed>
      </Stack>
    </Container>
  );
}
