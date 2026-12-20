import { createGetUrl } from 'fumadocs-core/source';

export const appName = '王国保卫战修改教程';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
export const docsContentPath = 'src/content/docs';

// GitHub repository that contains this documentation. The Pages workflow sets
// these from the repository being deployed; the defaults are for local usage.
export const gitConfig = {
  user: process.env.NEXT_PUBLIC_GITHUB_OWNER ?? 'MC123ACD',
  repo: process.env.NEXT_PUBLIC_GITHUB_REPO ?? 'kr_mod_tutorial',
  branch: process.env.NEXT_PUBLIC_GITHUB_BRANCH ?? 'main',
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
