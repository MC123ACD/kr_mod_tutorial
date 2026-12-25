import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { docsBaseOptions, siteTabs } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...docsBaseOptions()}
      tabs={siteTabs}
      tabMode="top"
    >
      {children}
    </DocsLayout>
  );
}
