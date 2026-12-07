import { Link, LinkProvider, matchHref, type LinkComponentProps } from '@mozabes/ygg-ui';

// Hand ygg-ui your router's link once; Link, Button href and every nav item then use it.
function RouterLink({ href, ...rest }: LinkComponentProps) {
  return <a href={href} {...rest} />; // swap for your router's <Link to={href}>
}

export function Example() {
  return (
    <LinkProvider component={RouterLink} isActive={(href, end) => matchHref('/team', href, end)}>
      <Link href="/team">Team</Link>
    </LinkProvider>
  );
}
