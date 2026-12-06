import { expect, getArticleHrefList, test } from './fixtures';

const EXTERNAL_STYLESHEET_PATTERN = /<link[^>]+rel="stylesheet"[^>]+href="https?:\/\//;
const FONT_PRELOAD_PATTERN = /<link[^>]+rel="preload"[^>]+as="font"/;
const IMAGE_PRELOAD_PATTERN = /<link[^>]+rel="preload"[^>]+as="image"/g;

test.describe('로딩 성능 회귀 방지', () => {
  test.skip(({ isMobile }) => isMobile, 'HTML과 응답 헤더 검사라 한 프로젝트에서만 돌려요.');

  test('홈은 렌더링을 막는 외부 stylesheet와 폰트 preload가 없어요', async ({ request }) => {
    const html = await (await request.get('/')).text();

    expect(html).not.toMatch(EXTERNAL_STYLESHEET_PATTERN);
    expect(html).not.toMatch(FONT_PRELOAD_PATTERN);
  });

  test('홈은 이미지를 한 장만 preload해요', async ({ request }) => {
    const html = await (await request.get('/')).text();

    expect(html.match(IMAGE_PRELOAD_PATTERN) ?? []).toHaveLength(1);
  });

  test('글 상세도 외부 stylesheet와 폰트 preload가 없어요', async ({ page, request }) => {
    const [href] = await getArticleHrefList(page);
    const html = await (await request.get(href)).text();

    expect(html).not.toMatch(EXTERNAL_STYLESHEET_PATTERN);
    expect(html).not.toMatch(FONT_PRELOAD_PATTERN);
  });

  test('영상이 있는 발표 상세는 처음 HTML에 YouTube iframe이 없어요', async ({ request }) => {
    const listHtml = await (await request.get('/talks')).text();
    const hrefList = [...new Set(listHtml.match(/\/talks\/[a-z0-9-]+/g) ?? [])];

    expect(hrefList.length).toBeGreaterThan(0);

    for (const href of hrefList) {
      const html = await (await request.get(href)).text();

      expect(html, href).not.toContain('<iframe');
    }
  });

  test('글 목록 API는 CDN 캐시 헤더와 함께 다음 페이지를 돌려줘요', async ({ request }) => {
    const response = await request.get('/api/articles?excludeFeatured=true');
    const { articleList, nextCursor } = await response.json();

    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toContain('s-maxage=300');
    expect(Array.isArray(articleList)).toBe(true);
    expect(nextCursor === null || typeof nextCursor === 'string').toBe(true);
  });

  test('sitemap과 robots를 제공해요', async ({ request }) => {
    const sitemap = await request.get('/sitemap.xml');
    const robots = await request.get('/robots.txt');

    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain('/articles/');
    expect(robots.status()).toBe(200);
  });
});
