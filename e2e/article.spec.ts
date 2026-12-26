import { expect, getArticleHrefList, getArticleLinkList, test } from './fixtures';

const CODE_FIGURE_SELECTOR = 'figure[data-rehype-pretty-code-figure]';
const MAX_ARTICLE_SEARCH_COUNT = 8;

test.describe('글 상세', () => {
  test('홈에서 글을 누르면 제목과 본문을 보여줘요', async ({ page }) => {
    await page.goto('/');

    const articleLink = getArticleLinkList(page).first();
    const title = ((await articleLink.getAttribute('aria-label')) ?? '').replace(/ 글 읽기$/, '');

    await articleLink.click();

    await expect(page).toHaveURL(/\/articles\/.+/);

    await expect(
      page.getByRole('heading', {
        level: 1,
      }),
    ).toHaveText(title);

    await expect(page.locator('article .prose')).not.toBeEmpty();
    await expect(page).toHaveTitle(new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  });

  test('목차 항목을 누르면 그 제목으로 이동해요', async ({ isMobile, page }) => {
    test.skip(isMobile, '데스크톱 목차 패널 시나리오예요.');

    const [href] = await getArticleHrefList(page);

    await page.goto(href);

    const tableOfContents = page.locator('aside');

    test.skip((await tableOfContents.count()) === 0, '이 글에는 목차가 없어요.');

    await tableOfContents.hover();

    const firstItem = tableOfContents
      .getByRole('navigation', {
        name: '글 목차 네비게이션',
      })
      .getByRole('link')
      .first();

    const headingId = decodeURIComponent((await firstItem.getAttribute('href')) ?? '').slice(1);

    await firstItem.click();

    await expect.poll(() => decodeURIComponent(new URL(page.url()).hash)).toBe(`#${headingId}`);
    await expect(page.locator(`[id="${headingId}"]`)).toBeInViewport();
  });

  test('모바일에서는 목차를 서랍으로 열고, 항목을 누르면 닫히면서 이동해요', async ({
    isMobile,
    page,
  }) => {
    test.skip(!isMobile, '모바일 목차 서랍 시나리오예요.');

    const [href] = await getArticleHrefList(page);

    await page.goto(href);

    const trigger = page.getByRole('button', {
      name: '목차 열기',
    });

    test.skip((await trigger.count()) === 0, '이 글에는 목차가 없어요.');

    await trigger.click();

    const drawer = page.getByRole('dialog');

    await expect(drawer).toBeVisible();

    const firstItem = drawer.getByRole('link').first();
    const headingId = decodeURIComponent((await firstItem.getAttribute('href')) ?? '').slice(1);

    await firstItem.click();

    await expect(drawer).toBeHidden();
    await expect.poll(() => decodeURIComponent(new URL(page.url()).hash)).toBe(`#${headingId}`);
  });

  test('코드 블록의 복사 버튼을 누르면 코드가 복사돼요', async ({ context, isMobile, page }) => {
    test.skip(isMobile, '클립보드 권한은 데스크톱 프로젝트에서만 확인해요.');

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    const hrefList = (await getArticleHrefList(page)).slice(0, MAX_ARTICLE_SEARCH_COUNT);
    let hasCodeBlock = false;

    for (const href of hrefList) {
      await page.goto(href);

      if ((await page.locator(CODE_FIGURE_SELECTOR).count()) > 0) {
        hasCodeBlock = true;
        break;
      }
    }

    test.skip(!hasCodeBlock, '최근 글에 코드 블록이 없어요.');

    const figure = page.locator(CODE_FIGURE_SELECTOR).first();
    const code = await figure.locator('code').first().textContent();

    await figure
      .getByRole('button', {
        name: '코드 복사하기',
      })
      .click();

    await expect(
      figure.getByRole('button', {
        name: '복사했어요',
      }),
    ).toBeVisible();

    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);

    await expect(
      figure.getByRole('button', {
        name: '코드 복사하기',
      }),
    ).toBeVisible();
  });

  test('없는 글 주소는 404 페이지를 보여줘요', async ({ page }) => {
    const response = await page.goto('/articles/this-article-does-not-exist');

    expect(response?.status()).toBe(404);

    await expect(
      page.getByRole('heading', {
        name: '페이지를 찾지 못했어요',
      }),
    ).toBeVisible();

    await expect(
      page.getByRole('link', {
        name: '홈으로 가기',
      }),
    ).toHaveAttribute('href', '/');
  });

  test('글 상세의 canonical은 홈이 아니라 자기 주소예요', async ({ page }) => {
    const [href] = await getArticleHrefList(page);

    await page.goto(href);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');

    expect(new URL(canonical ?? '').pathname).toBe(href);
  });

  test('글의 공유 이미지를 PNG로 내려주고, 없는 글이면 404예요', async ({ page, request }) => {
    const [href] = await getArticleHrefList(page);
    const response = await request.get(`${href}/og`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('image/png');

    const missingResponse = await request.get('/articles/this-article-does-not-exist/og');

    expect(missingResponse.status()).toBe(404);
  });
});
