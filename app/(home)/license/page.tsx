import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { siteSource } from '@/lib/source';
import { getMDXComponents } from '@/components/mdx';
import { SitePage } from '@/components/site-page';

export default async function LicensePage() {
  const page = siteSource.getPage(['license']);
  if (!page) notFound();

  const { body: MDX } = await page.data.load();

  return (
    <SitePage title={page.data.title} description={page.data.description}>
      <MDX components={getMDXComponents()} />
    </SitePage>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const page = siteSource.getPage(['license']);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
