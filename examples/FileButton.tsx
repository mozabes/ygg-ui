import { FileButton } from '@mozabes/ygg-ui';

export function Example() {
  return <FileButton accept="image/*" onFiles={([photo]) => console.log(photo.name)}>Add photo</FileButton>;
}
