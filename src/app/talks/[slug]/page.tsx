import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ArrowRight, Clock, Play } from 'lucide-react';

import { ArticleThumbnail, YouTubePlayer } from '@/domains/article/components';
import { ProfileCard } from '@/domains/author/components';
import { getTalkThumbnailUrl, TALK_LIST } from '@/domains/author/constants';
import { AuthorAvatar, Badge, Button } from '@/shared/components';
import { PROFILE } from '@/shared/constants';
import { formatDate } from '@/shared/utils';

import type { Metadata } from 'next';

interface TalkDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return TALK_LIST.map(({ slug }) => ({
    slug,
  }));
}

function findTalk(slug: string) {
  return TALK_LIST.find((talk) => talk.slug === slug);
}

export async function generateMetadata({ params }: TalkDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const talk = findTalk(slug);

  if (talk === undefined) {
    return {
      description: '페이지 주소가 정확한지 확인해 주세요',
      title: '페이지를 찾지 못했어요',
    };
  }

  const { description, title } = talk;
  const url = `/talks/${slug}`;
  const thumbnailUrl = getTalkThumbnailUrl(talk);

  return {
    alternates: {
      canonical: url,
    },
    authors: [
      {
        name: PROFILE.koreanName,
      },
    ],
    description,
    openGraph: {
      description,
      images:
        thumbnailUrl === undefined
          ? undefined
          : [
              {
                alt: title,
                url: thumbnailUrl,
              },
            ],
      title,
      type: 'video.other',
      url,
    },
    title,
    twitter: {
      card: thumbnailUrl === undefined ? 'summary' : 'summary_large_image',
      images: thumbnailUrl === undefined ? undefined : [thumbnailUrl],
    },
  };
}

export default async function TalkDetailPage({ params }: TalkDetailPageProps) {
  const { slug } = await params;
  const talk = findTalk(slug);

  if (talk === undefined) {
    notFound();
  }

  const { date, description, event, retrospectiveSlug, title, videoId } = talk;
  const otherTalkList = TALK_LIST.filter((otherTalk) => otherTalk.slug !== slug);

  return (
    <div className="flex flex-col">
      <header className="max-w-article mx-auto mb-8 flex w-full flex-col gap-4 md:mb-10">
        <Badge variant="secondary">{event}</Badge>
        <h1 className="text-3xl leading-tight font-bold tracking-tight break-keep md:text-5xl">
          {title}
        </h1>
        <p className="text-muted-foreground text-lg leading-relaxed break-keep">{description}</p>
        <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
          <AuthorAvatar size="sm" aria-hidden="true" className="bg-muted rounded-full" />
          <span className="text-foreground font-medium">{PROFILE.koreanName}</span>
          <time dateTime={date}>{formatDate(date)}</time>
        </div>
      </header>

      {videoId === undefined ? (
        <div className="max-w-article relative mx-auto w-full overflow-hidden rounded-2xl">
          <ArticleThumbnail
            src={getTalkThumbnailUrl(talk)}
            alt={title}
            priority
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-white">
            <Clock aria-hidden="true" className="size-6" />
            <p className="font-medium">발표 영상은 준비 중이에요</p>
            <p className="text-sm text-white/80">영상이 공개되면 이곳에서 바로 볼 수 있어요.</p>
          </div>
        </div>
      ) : (
        <YouTubePlayer
          title={title}
          videoId={videoId}
          priority
          thumbnailUrl={getTalkThumbnailUrl(talk)}
          className="max-w-article mx-auto my-0 w-full rounded-2xl shadow-lg"
        />
      )}

      <div className="max-w-article mx-auto mt-6 w-full">
        <div className="flex flex-wrap gap-2">
          {retrospectiveSlug && (
            <Button asChild>
              <Link href={`/articles/${retrospectiveSlug}`}>
                발표 회고 읽기
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          )}
          {videoId !== undefined && (
            <Button asChild variant="secondary">
              <a
                href={`https://www.youtube.com/watch?v=${videoId}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Play aria-hidden="true" />
                YouTube에서 보기
              </a>
            </Button>
          )}
        </div>

        <div className="my-12 border-y py-8 md:my-16">
          <ProfileCard />
        </div>

        {otherTalkList.length > 0 && (
          <section aria-labelledby="other-talk-heading">
            <h2 id="other-talk-heading" className="mb-2 text-lg font-bold tracking-tight">
              다른 발표
            </h2>
            <ul className="divide-y">
              {otherTalkList.map((otherTalk) => (
                <li key={otherTalk.slug}>
                  <Link
                    href={`/talks/${otherTalk.slug}`}
                    className="group flex items-center gap-4 py-4 md:gap-6"
                  >
                    <ArticleThumbnail
                      src={getTalkThumbnailUrl(otherTalk)}
                      sizes="(max-width: 768px) 128px, 176px"
                      className="w-32 shrink-0 rounded-lg md:w-44"
                    />
                    <div className="min-w-0 space-y-1">
                      <p className="text-muted-foreground text-xs font-semibold">
                        {otherTalk.event}
                      </p>
                      <p className="group-hover:text-link line-clamp-2 font-bold tracking-tight break-keep transition-colors">
                        {otherTalk.title}
                      </p>
                      <time
                        dateTime={otherTalk.date}
                        className="text-muted-foreground block text-sm"
                      >
                        {formatDate(otherTalk.date)}
                      </time>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
