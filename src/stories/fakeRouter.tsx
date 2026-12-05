import { createContext, useContext, useState, type ReactNode } from 'react';
import { LinkProvider, matchHref, type LinkComponentProps } from '../components/link/LinkProvider';

// An in-memory router for stories: links navigate without leaving the Storybook iframe, and
// nav components light up the current item through LinkProvider's `isActive`. It is also the
// shape of a real integration (see LinkProvider's docs for react-router).

const PathContext = createContext<{ pathname: string; navigate: (to: string) => void }>({ pathname: '/', navigate: () => {} });

export const usePathname = () => useContext(PathContext).pathname;

function FakeLink({ href, onClick, ...rest }: LinkComponentProps) {
  const { navigate } = useContext(PathContext);
  return (
    <a
      {...rest}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        navigate(href);
      }}
    />
  );
}

export function FakeRouter({ initial = '/', children }: { initial?: string; children: ReactNode }) {
  const [pathname, navigate] = useState(initial);
  return (
    <PathContext.Provider value={{ pathname, navigate }}>
      <LinkProvider component={FakeLink} isActive={(href, end) => matchHref(pathname, href, end)}>
        {children}
      </LinkProvider>
    </PathContext.Provider>
  );
}

/** Shows the current fake path, so a story makes navigation visible. */
export function CurrentPath() {
  return (
    <code style={{ fontSize: 'var(--ygg-font-size-x-small)', color: 'var(--ygg-text-muted)' }}>
      path: {usePathname()}
    </code>
  );
}
