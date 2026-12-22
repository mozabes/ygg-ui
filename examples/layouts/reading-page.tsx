// A page of text: one readable column. Each Section brings the space above it.
import { Container, PageHeader, Section, Text } from '@mozabes/ygg-ui';

export function ReadingPage() {
  return (
    <Container size="small">
      <PageHeader title="Club rules" subtitle="Updated in March" />
      <Section title="Kit" size="medium">
        <Text>Shin guards at every session. Long studs stay at home until October.</Text>
      </Section>
      <Section title="Match days" size="medium">
        <Text>Arrive half an hour early, so everyone gets a proper warm-up.</Text>
      </Section>
    </Container>
  );
}
