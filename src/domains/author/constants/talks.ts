import { getYouTubeThumbnailUrl } from '@/shared/utils';

interface Talk {
  date: string;
  description: string;
  event: string;
  retrospectiveSlug?: string;
  slug: string;
  thumbnailImageUrl?: string;
  title: string;
  videoId?: string;
}

export const TALK_LIST: Talk[] = [
  {
    date: '2025-12-06',
    description: 'React 19의 새 기능들이 어떤 문제를 풀기 위해 등장했는지 살펴봐요.',
    event: 'TEO Conf 2025',
    slug: 'teo-conf-2025',
    title: 'React 19가 풀고자 한 문제들',
    videoId: '1743c72otzo',
  },
  {
    date: '2025-09-24',
    description: 'AI 에이전트를 동료로 삼아 일하는 프론트엔드 개발 워크플로를 소개해요.',
    event: 'LG SDC 2025',
    retrospectiveSlug: 'lg-sdc-2025',
    slug: 'lg-sdc-2025',
    title: 'AI 동료를 얻은 프론트엔드 개발자의 Workflow',
    videoId: 'VNzEPbjGT80',
  },
  {
    date: '2025-06-06',
    description:
      'AI를 두려움이 아닌 동료로 받아들이고, 함께 일하며 달라진 개발 워크플로를 이야기해요.',
    event: 'SSAFYnale 2025',
    retrospectiveSlug: '2025-ssafynale',
    slug: 'ssafynale-2025',
    thumbnailImageUrl:
      'https://accmalvr84px344o.public.blob.vercel-storage.com/articles/2025-ssafynale/img-2025-ssafynale-thumbnail.png',
    title: 'AI 너 내 동료가 돼라',
  },
  {
    date: '2024-07-07',
    description:
      '주니어 개발자로서 디자인 시스템을 처음 개발하며 겪은 시행착오와 배운 점을 나눠요.',
    event: 'SSAFYnale 2024',
    retrospectiveSlug: '2024-ssafynale',
    slug: 'ssafynale-2024',
    thumbnailImageUrl:
      'https://accmalvr84px344o.public.blob.vercel-storage.com/articles/2nd-ssafynale/img-2nd-ssafynale-thumbnail.jpg',
    title: '주니어 개발자의 우여곡절 디자인 시스템 개발기',
  },
  {
    date: '2024-01-20',
    description: 'PWA가 무엇이고 웹 경험을 어떻게 바꿔 가는지 이야기해요.',
    event: '엘리스트랙 2024 홈커밍데이',
    retrospectiveSlug: '2024-elice-track-homecoming-day',
    slug: 'elice-track-2024-homecoming-day',
    title: '진화하는 웹, PWA가 만들어가는 다음 웹 경험',
    videoId: 'yPCgYi3qVNg',
  },
].toSorted((a, b) => b.date.localeCompare(a.date));

/**
 * 발표의 썸네일 주소를 정합니다
 * @param talk 썸네일 정보를 가진 발표
 * @param talk.thumbnailImageUrl 직접 지정한 썸네일 주소, 있으면 우선 사용
 * @param talk.videoId YouTube 영상 ID, 썸네일 주소가 없을 때 maxresdefault 썸네일로 대체
 * @returns 썸네일 주소, 둘 다 없으면 undefined
 */
export function getTalkThumbnailUrl({
  thumbnailImageUrl,
  videoId,
}: Pick<Talk, 'thumbnailImageUrl' | 'videoId'>) {
  if (thumbnailImageUrl !== undefined) {
    return thumbnailImageUrl;
  }

  if (videoId === undefined) {
    return undefined;
  }

  return getYouTubeThumbnailUrl(videoId, 'maxresdefault');
}
