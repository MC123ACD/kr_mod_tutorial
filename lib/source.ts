import { llms, loader } from 'fumadocs-core/source';
import { withBasePath } from './base-path';
import { docsRoute } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { applyMdxPreset } from 'fumadocs-mdx/config';
import { remarkMdxMermaid } from 'fumadocs-core/mdx-plugins';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    // Collection-level `mdxOptions` replaces Fumadocs' default preset, so
    // rebuild it and append the Mermaid code-block transformer.
    mdxOptions: applyMdxPreset({
      remarkPlugins: [remarkMdxMermaid],
    }),
  },
  meta: {
    schema: metaSchema,
  },
});

const site = defineDocs({
  dir: 'content/site',
  docs: {
    schema: pageSchema,
    mdxOptions: applyMdxPreset({
      remarkPlugins: [remarkMdxMermaid],
    }),
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: docsRoute,
});

// Top-level pages (home, about, license) are kept out of the docs collection.
export const siteSource = loader(site.toFumadocsSource(), {
  baseUrl: '/',
});

export const docsLlms = llms(source, {
  // llms.txt / llms-full.txt links must also work below a GitHub Pages sub-path.
  renderUrl: (item) => withBasePath(item.url),
  renderPage: async (page) => `# ${page.data.title} (${withBasePath(page.url)})

${await page.data.getText('processed')}`,
});
