import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';

// Static export has no server: emit the search database as a build artifact and
// search it in the browser (see components/search.tsx).
export const revalidate = false;
export const dynamic = 'force-static';

export const { staticGET: GET } = createFromSource(source);
