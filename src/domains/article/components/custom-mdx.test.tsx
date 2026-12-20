// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vite-plus/test';

import { renderArticleMDX } from './custom-mdx';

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

  it('GFM 표를 table로 그려요', async () => {
    const html = renderToStaticMarkup((await renderArticleMDX(SOURCE)).content);

    expect(html).toContain('<table>');
  });

  it('MDX 문법이 잘못되면 오류를 던져요', async () => {
    await expect(renderArticleMDX('<div>닫지 않은 태그')).rejects.toThrow();
  });
});
