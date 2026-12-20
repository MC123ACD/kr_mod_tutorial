import type { ComponentPropsWithoutRef } from 'react';
import { withBasePath } from '@/lib/base-path';
import { cn } from '@/lib/cn';

type TutorialImageProps = ComponentPropsWithoutRef<'img'>;

/**
 * Content images are stored as root-relative `/media/...` paths. Prefix them
 * with the deployment sub-path so they keep working on GitHub Pages.
 */
export function TutorialImage({ src, alt = '', className, loading = 'lazy', ...props }: TutorialImageProps) {
  return (
    <img
      {...props}
      src={typeof src === 'string' ? withBasePath(src) : src}
      alt={alt}
      className={cn('rounded-lg', className)}
      loading={loading}
    />
  );
}
