'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SiteNavLink {
  title: ReactNode;
  url: string;
}

interface SiteNavLinksProps {
  links: SiteNavLink[];
  className?: string;
}

/** Site tab links for places where the Fumadocs layout tabs are not shown. */
export function SiteNavLinks({ links, className }: SiteNavLinksProps) {
  const pathname = usePathname();
  const current = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  return (
    <nav aria-label="站点导航" className={cn('flex flex-col gap-1', className)}>
      {links.map((link) => {
        const active =
          link.url === '/'
            ? current === '/'
            : current === link.url || current.startsWith(`${link.url}/`);

        return (
          <Link
            key={link.url}
            href={link.url}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-lg p-2 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent/50 hover:text-fd-accent-foreground',
              active && 'bg-fd-primary/10 text-fd-primary',
            )}
          >
            {link.title}
          </Link>
        );
      })}
    </nav>
  );
}
