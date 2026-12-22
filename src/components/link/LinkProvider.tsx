import { createContext, useCallback, useContext, type AnchorHTMLAttributes, type ComponentType, type ReactNode, type Ref } from 'react';

/** What ygg-ui hands the link component: an anchor's props, with `href` always set. */
export type LinkComponentProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
};

export type LinkComponent = ComponentType<LinkComponentProps>;

/** Decides whether a link is the current page. `end` asks for an exact match, not a prefix. */
export type IsLinkActive = (href: string, end: boolean) => boolean;

interface LinkConfig {
  component: LinkComponent | 'a';
  isActive?: IsLinkActive;
}

const LinkContext = createContext<LinkConfig>({ component: 'a' });

export interface LinkProviderProps {
  /**
   * Renders every internal link in ygg-ui (Link, Tabs, TabBar, NavRail, Dock, Sidebar,
   * Breadcrumb, PageHeader). Pass your router's link, adapted to take `href`. Default `<a>`.
   */
  component?: LinkComponent | 'a';
  /**
   * Marks nav items as current when they don't say so themselves (`active`). Usually
   * `(href, end) => matchHref(pathname, href, end)` with the router's pathname.
   */
  isActive?: IsLinkActive;
  /** The app. */
  children?: ReactNode;
}

/**
 * Plugs a router into ygg-ui without ygg-ui depending on one.
 *
 * ```tsx
 * // react-router
 * const RouterLink = ({ href, ...rest }: LinkComponentProps) => <Link to={href} {...rest} />;
 * function YggRouting({ children }) {
 *   const { pathname } = useLocation();
 *   return (
 *     <LinkProvider component={RouterLink} isActive={(href, end) => matchHref(pathname, href, end)}>
 *       {children}
 *     </LinkProvider>
 *   );
 * }
 * ```
 */
export function LinkProvider({ component = 'a', isActive, children }: LinkProviderProps) {
  return <LinkContext.Provider value={{ component, isActive }}>{children}</LinkContext.Provider>;
}

/** The link component set by the nearest LinkProvider (`'a'` without one). */
export function useLinkComponent(): LinkComponent | 'a' {
  return useContext(LinkContext).component;
}

/**
 * Returns `(href, end?, explicit?) => boolean`: an explicit `active` wins, then the provider's
 * `isActive`, else false.
 */
export function useIsLinkActive() {
  const { isActive } = useContext(LinkContext);
  return useCallback(
    (href: string | undefined, end = false, explicit?: boolean) => explicit ?? (href !== undefined && isActive ? isActive(href, end) : false),
    [isActive],
  );
}

/**
 * Pure path match for `isActive`: `/team` matches `/team` and `/team/roster`, never `/teams`.
 * With `end`, only an exact match counts. Query strings and hashes on `href` are ignored, and
 * a trailing slash on either side is too.
 */
export function matchHref(pathname: string, href: string, end = false): boolean {
  const trim = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
  const path = trim(pathname);
  const target = trim(href.split(/[?#]/)[0] || '/');
  if (path === target) return true;
  if (end) return false;
  return target === '/' ? false : path.startsWith(`${target}/`);
}

/** Renders the provider's link component (internal links only). */
export function RoutedLink(props: LinkComponentProps) {
  const C = useLinkComponent();
  // Not created here: it is the app's own link component, the same one on every render.
  // oxlint-disable-next-line react/static-components
  return <C {...props} />;
}

/**
 * True for hrefs a router can't handle: absolute URLs (`https:`, `mailto:`, `tel:`, any scheme),
 * protocol-relative `//host`, and in-page `#hash` jumps. Everything else is a route.
 */
export function isExternalHref(href: string): boolean {
  return /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href);
}
