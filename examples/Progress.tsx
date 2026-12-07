import { Progress, Stack } from '@mozabes/ygg-ui';

export function Example() {
  return (
    <Stack gap="small">
      <Progress label="Season played" value={64} showValue />
      {/* label | bar | value on one line; fixed widths keep a column of them aligned */}
      <Progress label="Ana" value={11} max={12} layout="inline" valueLabel="11/12" labelWidth="4rem" valueWidth="3rem" />
    </Stack>
  );
}
