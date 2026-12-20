import { llms, loader } from 'fumadocs-core/source';
import { withBasePath } from './base-path';
import { docsRoute } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: docsRoute,
});

export const docsLlms = llms(source, {
  // llms.txt / llms-full.txt links must also work below a GitHub Pages sub-path.
  renderUrl: (item) => withBasePath(item.url),
  renderPage: async (page) => `# ${page.data.title} (${withBasePath(page.url)})

${await page.data.getText('processed')}`,
});
