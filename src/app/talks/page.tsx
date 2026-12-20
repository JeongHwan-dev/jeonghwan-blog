import Link from 'next/link';

import { ArticleCard } from '@/domains/article/components';
import { getTalkThumbnailUrl, TALK_LIST } from '@/domains/author/constants';
import { PROFILE } from '@/shared/constants';
import { cn } from '@/shared/utils';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: {
    canonical: '/talks',
  },
  description: `${PROFILE.koreanName}의 컨퍼런스 발표 영상을 모았어요.`,
  title: 'Talks',
};

const TALK_CARD_LIST = TALK_LIST.map((talk) => ({
  date: talk.date,
  description: talk.description,
  slug: talk.slug,
  tagList: [talk.event],
  thumbnailImageUrl: getTalkThumbnailUrl(talk),
  title: talk.title,
}));

export default function TalksPage() {
  return (
    <div>
      <h1 className="mb-10 text-3xl font-bold tracking-tight md:text-4xl">발표</h1>
      <ul className="divide-y">
        {TALK_CARD_LIST.map(
          ({ date, description, slug, tagList, thumbnailImageUrl, title }, index) => (
            <li key={slug}>
              <Link
                href={`/talks/${slug}`}
                aria-label={`${title} 발표 보기`}
                className="ease-out-quint block transition-transform duration-200 motion-safe:active:scale-98"
              >
                <ArticleCard
                  title={title}
                  date={date}
                  description={description}
                  tagList={tagList}
                  thumbnailImagePriority={index === 0}
                  thumbnailImageUrl={thumbnailImageUrl}
                  className={cn(index === 0 && 'pt-0 md:pt-0')}
                />
              </Link>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
