import { useEffect } from 'react';
import { Button, Container, EmptyState, Link, Navbar, SiteFooter, ThemeToggle, ToastProvider } from '@mozabes/ygg-ui';
import { REPO } from './content';
import { Agents } from './pages/Agents';
import { Components } from './pages/Components';
import { Home } from './pages/Home';
import { Theming } from './pages/Theming';
import { BASE, Router } from './router';

const PAGES: Record<string, { title: string; page: () => React.JSX.Element }> = {
  '/': { title: 'React components for people and agents', page: Home },
  '/components': { title: 'Components', page: Components },
  '/agents': { title: 'For agents', page: Agents },
  '/theming': { title: 'Theming', page: Theming },
};

function NotFound() {
  return (
    <Container size="small">
      <EmptyState title="No page here" description="The address may be mistyped or the page may have moved.">
        <Button href="/">Go to the home page</Button>
      </EmptyState>
    </Container>
  );
}

/** The tab's name follows the page. */
function PageTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = `ygg-ui: ${title}`;
  }, [title]);
  return null;
}

export function App() {
  return (
    <ToastProvider>
      <Router>
        {(path) => {
          const route = PAGES[path];
          const Current = route?.page ?? NotFound;
          return (
            <>
              <PageTitle title={route?.title ?? 'Page not found'} />
              <Navbar
                collapseLinks
                contained
                plainLinks
                linksAlign="end"
                brand={<Link href="/" variant="muted" className="brand"><img className="mark" src={`${BASE}/favicon.svg`} alt="" />ygg-ui</Link>}
                actions={<ThemeToggle target="html" />}
              >
                <Link href="/components" variant="muted" aria-current={path === '/components' ? 'page' : undefined}>Components</Link>
                <Link href="/agents" variant="muted" aria-current={path === '/agents' ? 'page' : undefined}>For agents</Link>
                <Link href="/theming" variant="muted" aria-current={path === '/theming' ? 'page' : undefined}>Theming</Link>
                <Link href="/storybook/index.html" variant="muted">Storybook</Link>
                <Link href={REPO} variant="muted">GitHub</Link>
              </Navbar>
              <Current />
              <SiteFooter
                contained
                brand="ygg-ui"
                columns={[
                  { title: 'Library', links: [{ label: 'Components', href: '/components' }, { label: 'Theming', href: '/theming' }, { label: 'Storybook', href: '/storybook/index.html' }] },
                  { title: 'Project', links: [{ label: 'GitHub', href: REPO, external: true }, { label: 'Issues', href: `${REPO}/issues`, external: true }] },
                  { title: 'For agents', links: [{ label: 'Setup', href: '/agents' }, { label: 'llms.txt', href: `${BASE}/llms.txt`, external: true }, { label: 'llms-full.txt', href: `${BASE}/llms-full.txt`, external: true }] },
                ]}
              >
                MIT licensed. Made by <Link href="https://mikeobrien.io">Mike O’Brien</Link>.
              </SiteFooter>
            </>
          );
        }}
      </Router>
    </ToastProvider>
  );
}
