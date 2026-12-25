import type { ReactNode } from 'react';
import { DocsBody, DocsDescription, DocsTitle } from 'fumadocs-ui/layouts/docs/page';

interface SitePageProps {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}

/** Shared frame for top-level pages rendered inside the home layout. */
export function SitePage({ title, description, children }: SitePageProps) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-6 py-10">
      <DocsTitle>{title}</DocsTitle>
      <DocsDescription className="mb-0">{description}</DocsDescription>
      <DocsBody className="mt-6">{children}</DocsBody>
    </div>
  );
}
