import Link from 'next/link';

import { ArrowLeft } from 'lucide-react';

import { Button } from '@/shared/components';

import type { Metadata } from 'next';

const TITLE = '오프라인이에요';

const DESCRIPTION = '인터넷에 연결되면 다시 시도해 주세요';

export const metadata: Metadata = {
  alternates: {
    canonical: null,
  },
  description: DESCRIPTION,
  robots: {
    follow: false,
    index: false,
  },
  title: TITLE,
};

export default function OfflinePage() {
  return (
    <div className="h-main-full flex flex-col items-center justify-center">
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-2 text-center md:gap-3">
          <div aria-hidden className="tossface text-6xl md:text-7xl">
            📡
          </div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{TITLE}</h1>
          <p className="text-muted-foreground md:text-lg">{DESCRIPTION}</p>
        </div>
        <Button asChild>
          <Link href="/">
            <ArrowLeft />
            홈으로 가기
          </Link>
        </Button>
      </div>
    </div>
  );
}
