import type { BaseLayoutProps, LayoutTab, LinkItemType } from 'fumadocs-ui/layouts/shared';
import { SiteNavLinks } from '@/components/site-nav';
import { appName, gitConfig } from './shared';

/** Top-level site tabs shared by the home layout and the docs layout. */
export const siteTabs = [
  { title: '主页', url: '/' },
  { title: '文档', url: '/docs' },
  { title: '关于', url: '/about' },
  { title: '许可证', url: '/license' },
] satisfies LayoutTab[];

const siteLinks = [
  { text: '主页', url: '/' },
  { text: '文档', url: '/docs', active: 'nested-url' },
  { text: '关于', url: '/about' },
  { text: '许可证', url: '/license' },
] satisfies LinkItemType[];

function sharedOptions(): BaseLayoutProps {
  return {
    nav: {
      // JSX supported
      title: appName,
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}

/** Home layout options, with the site tabs rendered in the top bar. */
export function baseOptions(): BaseLayoutProps {
  return {
    ...sharedOptions(),
    links: siteLinks,
  };
}

/** Docs layout options; tabs are passed to `DocsLayout` instead of `links`. */
export function docsBaseOptions(): BaseLayoutProps {
  return {
    ...sharedOptions(),
    // The top tabs are hidden on small screens, so expose them in the mobile
    // sidebar drawer as well.
    links: [
      {
        type: 'custom',
        on: 'menu',
        children: (
          <SiteNavLinks
            links={siteTabs.map(({ title, url }) => ({ title, url }))}
            className="md:hidden"
          />
        ),
      },
    ],
  };
}
