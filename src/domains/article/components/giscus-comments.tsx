'use client';

import Giscus from '@giscus/react';
import { useTheme } from 'next-themes';
import { useIsClient } from 'react-simplikit';

const GISCUS_REPOSITORY = process.env.NEXT_PUBLIC_GISCUS_REPOSITORY;

const GISCUS_REPOSITORY_ID = process.env.NEXT_PUBLIC_GISCUS_REPOSITORY_ID;

const GISCUS_CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;

const isGiscusConfigInvalid =
  GISCUS_REPOSITORY === undefined ||
  !GISCUS_REPOSITORY.includes('/') ||
  GISCUS_REPOSITORY_ID === undefined ||
  GISCUS_CATEGORY_ID === undefined;

function GiscusComments() {
  const { resolvedTheme } = useTheme();

  const isClient = useIsClient();

  if (isGiscusConfigInvalid || !isClient) {
    return null;
  }

  return (
    <Giscus
      loading="lazy"
      category="Announcements"
      categoryId={GISCUS_CATEGORY_ID}
      emitMetadata="0"
      inputPosition="bottom"
      lang="ko"
      mapping="pathname"
      reactionsEnabled="1"
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- isGiscusConfigInvalid에서 '/' 포함을 확인했어요.
      repo={GISCUS_REPOSITORY as `${string}/${string}`}
      repoId={GISCUS_REPOSITORY_ID}
      strict="0"
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
    />
  );
}

export { GiscusComments };
