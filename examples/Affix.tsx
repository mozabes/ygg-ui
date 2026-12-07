import { Affix, Text } from '@mozabes/ygg-ui';

export function Example() {
  return (
    <Affix offsetTop={120}>
      <Text>Pinned to the top of the window after 120px of scrolling.</Text>
    </Affix>
  );
}
