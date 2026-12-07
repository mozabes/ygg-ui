// The two page-level compositions the pages share, each a ygg-ui component with its props filled in.
import type { ReactNode } from 'react';
import { Code, Container } from '@mozabes/ygg-ui';

export function Page({ children }: { children: ReactNode }) {
  return (
    <Container as="main" size="large" className="page">
      {children}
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
