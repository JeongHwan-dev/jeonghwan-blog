import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vite-plus/test';

import { YouTubePlayer } from './youtube-player';

const getThumbnail = (container: HTMLElement) => container.querySelector('img');

describe('YouTubePlayer', () => {
  it('처음에는 iframe 없이 재생 버튼을 보여줘요', () => {
    const { container } = render(<YouTubePlayer title="발표 제목" videoId="abc123" />);

    expect(
      screen.getByRole('button', {
        name: '발표 제목 영상 재생',
      }),
    ).toBeInTheDocument();

    expect(container.querySelector('iframe')).toBeNull();
  });

  it('제목이 없으면 버튼 이름을 "YouTube 영상 재생"으로 해요', () => {
    render(<YouTubePlayer videoId="abc123" />);

    expect(
      screen.getByRole('button', {
        name: 'YouTube 영상 재생',
      }),
    ).toBeInTheDocument();
  });

  it('썸네일을 지정하지 않으면 영상의 hqdefault 썸네일을 써요', () => {
    const { container } = render(<YouTubePlayer videoId="abc123" />);

    expect(decodeURIComponent(getThumbnail(container)?.getAttribute('src') ?? '')).toContain(
      'https://i.ytimg.com/vi/abc123/hqdefault.jpg',
    );
  });

  it('썸네일을 지정하면 그 이미지를 써요', () => {
    const { container } = render(
      <YouTubePlayer
        thumbnailUrl="https://i.ytimg.com/vi/abc123/maxresdefault.jpg"
        videoId="abc123"
      />,
    );

    expect(decodeURIComponent(getThumbnail(container)?.getAttribute('src') ?? '')).toContain(
      'maxresdefault.jpg',
    );
  });

  it('priority면 썸네일을 먼저 불러와요', () => {
    const { container } = render(<YouTubePlayer priority videoId="abc123" />);

    expect(getThumbnail(container)).toHaveAttribute('loading', 'eager');
    expect(getThumbnail(container)).toHaveAttribute('fetchpriority', 'high');
  });

  it('재생 버튼을 누르면 자동 재생 iframe으로 바뀌어요', async () => {
    const { container } = render(<YouTubePlayer title="발표 제목" videoId="abc123" />);

    await userEvent.click(
      screen.getByRole('button', {
        name: '발표 제목 영상 재생',
      }),
    );

    expect(screen.getByTitle('발표 제목')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/abc123?autoplay=1',
    );

    expect(screen.queryByRole('button')).toBeNull();
    expect(getThumbnail(container)).toBeNull();
  });

  it('제목이 없으면 iframe 제목에 영상 id를 써요', async () => {
    render(<YouTubePlayer videoId="abc123" />);

    await userEvent.click(screen.getByRole('button'));

    expect(screen.getByTitle('YouTube video player: abc123')).toBeInTheDocument();
  });
});
