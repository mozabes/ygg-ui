import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { LinkProvider, matchHref, type LinkComponentProps } from '@mozabes/ygg-ui';

// Just enough history routing for four pages; the site takes no dependency the library doesn't.
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const NAV_EVENT = 'site:navigate';

function currentPath() {
  const path = window.location.pathname.slice(BASE.length).replace(/\/(index\.html)?$/, '');
  return path || '/';
}

// Files served beside the app (Storybook, llms.txt) are real navigations, not app routes.
const isAppRoute = (href: string) => href.startsWith('/') && !href.startsWith('/storybook') && !/\.[a-z]+$/.test(href);

function SiteLink({ href, onClick, ...rest }: LinkComponentProps) {
  const follow = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e);
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || !isAppRoute(href)) return;
      e.preventDefault();
      window.history.pushState(null, '', BASE + href);
      window.dispatchEvent(new Event(NAV_EVENT));
      window.scrollTo(0, 0);
    },
    [href, onClick],
  );
  return <a {...rest} href={href.startsWith('/') ? BASE + href : href} onClick={follow} />;
}

export function Router({ children }: { children: (path: string) => ReactNode }) {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const update = () => setPath(currentPath());
    window.addEventListener('popstate', update);
    window.addEventListener(NAV_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(NAV_EVENT, update);
    };
  }, []);
  // A link to a section of another page: the section only exists once that page has rendered.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [path]);
  return (
    <LinkProvider component={SiteLink} isActive={(href, end) => matchHref(path, href, end)}>
      {children(path)}
    </LinkProvider>
  );
}
