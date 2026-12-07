// The few page-level pieces, each composed from ygg-ui.
import type { ReactNode } from 'react';
import { Code, Container, Heading, Stack, Text } from '@mozabes/ygg-ui';
import { type Hue } from './content';

export const hueVar = (hue: Hue) => `var(--ygg-spectrum-${hue})`;

export function Section({ title, lede, children }: { title: ReactNode; lede?: ReactNode; children: ReactNode }) {
  return (
    <Stack as="section" gap="large" className="section">
      <Stack gap="xSmall">
        <Heading level={2}>{title}</Heading>
        {lede && <Text tone="muted" size="large" className="measure">{lede}</Text>}
      </Stack>
      {children}
    </Stack>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <Container size="large">
      <main>{children}</main>
    </Container>
  );
}

export function Command({ children }: { children: string }) {
  return (
    <Code block copyable language="sh" className="command">
      {children}
    </Code>
  );
}
