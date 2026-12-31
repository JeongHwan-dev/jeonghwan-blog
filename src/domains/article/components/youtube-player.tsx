'use client';

import Image from 'next/image';

import { cn } from 'cn';
import { Play } from 'lucide-react';
import { useBooleanState } from 'react-simplikit';

import { getYouTubeThumbnailUrl } from '@/shared/utils';

import type { ComponentProps } from 'react';

interface YouTubePlayerProps extends ComponentProps<'div'> {
  priority?: boolean;
  thumbnailUrl?: string;
  videoId: string;
}

const YOUTUBE_EMBED_URL = 'https://www.youtube.com/embed';

function YouTubePlayer({
  className,
  priority = false,
  thumbnailUrl,
  title,
  videoId,
  ...props
}: YouTubePlayerProps) {
  const [isPlaying, { setTrue: play }] = useBooleanState(false);

  return (
    <div
      className={cn('relative my-6 aspect-video overflow-hidden rounded-md', className)}
      {...props}
    >
      {isPlaying ? (
        // oxlint-disable-next-line react/iframe-missing-sandbox -- 신뢰하는 YouTube 임베드예요. 재생에 필요한 allow-scripts, allow-same-origin 조합을 이 룰이 허용하지 않아요.
        <iframe
          src={`${YOUTUBE_EMBED_URL}/${videoId}?autoplay=1`}
          title={title ?? `YouTube video player: ${videoId}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="size-full border-0"
        />
      ) : (
        <button
          type="button"
          aria-label={`${title ?? 'YouTube'} 영상 재생`}
          className="group bg-muted absolute inset-0 size-full cursor-pointer"
          onClick={play}
        >
          <Image
            src={thumbnailUrl ?? getYouTubeThumbnailUrl(videoId)}
            alt=""
            fill
            fetchPriority={priority ? 'high' : undefined}
            loading={priority ? 'eager' : undefined}
            sizes="(max-width: 768px) 100vw, 720px"
            className="object-cover"
          />
          <span className="ease-out-quint absolute top-1/2 left-1/2 flex size-16 -translate-1/2 items-center justify-center rounded-full bg-black/70 text-white transition-transform duration-200 motion-safe:group-hover:scale-110">
            <Play aria-hidden="true" className="size-7 fill-current" />
          </span>
        </button>
      )}
    </div>
  );
}

export { YouTubePlayer };
