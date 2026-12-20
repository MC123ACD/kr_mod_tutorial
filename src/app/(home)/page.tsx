'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/docs/');
  }, [router]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-fd-muted-foreground">正在前往文档…</p>
      <Link href="/docs" className="font-medium underline">
        如果没有自动跳转，请点击这里
      </Link>
    </div>
  );
}
