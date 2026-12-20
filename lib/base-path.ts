const configuredBasePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/^\/+|\/+$/g, '');

/** The deployment sub-path, kept in sync with `basePath` in next.config.mjs. */
export const basePath = configuredBasePath ? `/${configuredBasePath}` : '';

/** Prefix an absolute in-app URL with the deployment sub-path. */
export function withBasePath(path: string): string {
  if (!basePath || !path.startsWith('/')) return path;
  if (path === basePath || path.startsWith(`${basePath}/`)) return path;
  return `${basePath}${path}`;
}
