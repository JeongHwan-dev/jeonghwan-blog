import { evaluate } from 'next-mdx-remote-client/rsc';
// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { prerender } from 'react-dom/static';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { renderArticleMDX } from './custom-mdx';

import type { ComponentProps, ComponentType } from 'react';

const { imageSizeMock } = vi.hoisted(() => ({
  imageSizeMock: vi.fn(),
}));

vi.mock('image-size', () => ({
  imageSize: imageSizeMock,
}));

vi.mock('next-mdx-remote-client/rsc', async (importOriginal) => {
  const original = await importOriginal<typeof import('next-mdx-remote-client/rsc')>();

  return {
    ...original,
    evaluate: vi.fn(original.evaluate),
  };
});

vi.mock('next/cache', () => ({
  unstable_cache: <T,>(callback: T) => callback,
}));

const SOURCE = `
## 첫 번째 제목

본문에 [내부 링크](/talks)와 [외부 링크](https://github.com)가 있어요.

### 하위 제목

\`\`\`ts
const a = 1;
\`\`\`

## 두 번째 제목

| 이름 | 값 |
| --- | --- |
| a | 1 |
`;

const renderImage = async (src: string) => {
  const { content } = await renderArticleMDX(`![설명](${src})`);
  const { prelude } = await prerender(content);
  const html = await new Response(prelude).text();

  return html.match(/<img[^>]*>/)?.[0];
};

describe('renderArticleMDX', () => {
  it('제목에서 중첩된 목차를 뽑아요', async () => {
    const { toc } = await renderArticleMDX(SOURCE);

    expect(toc).toMatchObject([
      {
        children: [
          {
            depth: 3,
            id: '하위-제목',
            value: '하위 제목',
          },
        ],
        depth: 2,
        id: '첫-번째-제목',
        value: '첫 번째 제목',
      },
      {
        depth: 2,
        id: '두-번째-제목',
        value: '두 번째 제목',
      },
    ]);
  });

  it('제목이 없으면 목차가 비어 있어요', async () => {
    const { toc } = await renderArticleMDX('제목 없는 본문이에요.');

    expect(toc ?? []).toEqual([]);
  });

  it('목차의 id와 같은 id를 본문 제목에 붙여요', async () => {
    const html = renderToStaticMarkup((await renderArticleMDX(SOURCE)).content);

    expect(html).toContain('<h2 id="첫-번째-제목">');
    expect(html).toContain('<h3 id="하위-제목">');
  });

  it('외부 링크는 새 탭으로 열어요', async () => {
    const html = renderToStaticMarkup((await renderArticleMDX(SOURCE)).content);

    expect(html).toMatch(/<a href="https:\/\/github\.com"[^>]*target="_blank"/);
    expect(html).toMatch(/<a href="https:\/\/github\.com"[^>]*rel="noopener noreferrer"/);
  });

  it('내부 링크는 같은 탭에서 열어요', async () => {
    const html = renderToStaticMarkup((await renderArticleMDX(SOURCE)).content);
    const [internalLink] = html.match(/<a[^>]*href="\/talks"[^>]*>/) ?? [];

    expect(internalLink).toBeDefined();
    expect(internalLink).not.toContain('target=');
  });

  it('코드 블록을 하이라이트하고 복사 버튼을 붙여요', async () => {
    const html = renderToStaticMarkup((await renderArticleMDX(SOURCE)).content);

    expect(html).toContain('data-rehype-pretty-code-figure');
    expect(html).toContain('--shiki-light');
    expect(html).toContain('코드 복사하기');
  });

  it('인용문에 본문 스타일을 붙여요', async () => {
    const html = renderToStaticMarkup((await renderArticleMDX('> 인용문')).content);

    expect(html).toContain('<blockquote class="custom-mdx-blockquote">');
  });

  it('주소가 없는 링크는 글자로, 주소가 없는 이미지는 빈 값으로 그려요', async () => {
    await renderArticleMDX('본문');

    const { a: Anchor, img: Img } = vi.mocked(evaluate).mock.lastCall![0].components as {
      a: ComponentType<ComponentProps<'a'>>;
      img: ComponentType<ComponentProps<'img'>>;
    };

    const { prelude } = await prerender(
      <p>
        <Anchor>링크</Anchor>
        <Img />
      </p>,
    );

    expect(await new Response(prelude).text()).toBe(
      '<p><span class="text-muted-foreground">링크</span></p>',
    );
  });

  it('GFM 표를 table로 그려요', async () => {
    const html = renderToStaticMarkup((await renderArticleMDX(SOURCE)).content);

    expect(html).toContain('<table>');
  });

  it('MDX 문법이 잘못되면 오류를 던져요', async () => {
    await expect(renderArticleMDX('<div>닫지 않은 태그')).rejects.toThrow('Expected a closing tag');
  });

  describe('이미지', () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
      fetchMock.mockReset();
      fetchMock.mockImplementation(async () => new Response('image'));
      imageSizeMock.mockReset();

      imageSizeMock.mockReturnValue({
        height: 300,
        width: 400,
      });

      vi.stubGlobal('fetch', fetchMock);
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('실제 이미지 크기를 width와 height로 써요', async () => {
      const image = await renderImage('https://img.example.com/a.png');

      expect(image).toContain('alt="설명"');
      expect(image).toContain('width="400"');
      expect(image).toContain('height="300"');
    });

    it.each([
      [4, 400, 300],
      [5, 300, 400],
      [6, 300, 400],
    ])('EXIF 방향이 %i이면 %i×%i로 그려요', async (orientation, width, height) => {
      imageSizeMock.mockReturnValue({
        height: 300,
        orientation,
        width: 400,
      });

      const image = await renderImage('https://img.example.com/a.jpg');

      expect(image).toContain(`width="${width}"`);
      expect(image).toContain(`height="${height}"`);
    });

    it('이미지를 가져오지 못하면 1280×720으로 그려요', async () => {
      fetchMock.mockImplementation(
        async () =>
          new Response(null, {
            status: 404,
          }),
      );

      const image = await renderImage('https://img.example.com/a.png');

      expect(image).toContain('width="1280"');
      expect(image).toContain('height="720"');
    });

    it('허용한 호스트의 이미지만 최적화해요', async () => {
      expect(await renderImage('https://i.ytimg.com/a.png')).toContain('/_next/image?url=');

      const externalImage = await renderImage('https://img.example.com/a.png');

      expect(externalImage).toContain('src="https://img.example.com/a.png"');
      expect(externalImage).not.toContain('/_next/image');
      expect(await renderImage('a.png')).toContain('src="a.png"');
    });
  });
});
