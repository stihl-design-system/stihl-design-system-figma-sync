import type { AnchorHTMLAttributes } from 'react';
import { navigate } from '../router.ts';

interface RouteLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'onClick'
> {
  to: string;
}

/**
 * A link to a page of this app that the router follows without loading the
 * page again. Components of the design system take it as their
 * `linkComponent`. Clicks with a modifier key open a new tab as usual.
 */
export function RouteLink({ to, ...rest }: RouteLinkProps) {
  return (
    <a
      {...rest}
      href={to}
      onClick={(event) => {
        if (
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          event.preventDefault();
          navigate(to);
        }
      }}
    />
  );
}
