import { expect, getArticleItemList, getArticleLinkList, getTagLinkList, test } from './fixtures';

const PAGE_SIZE = 8;
const MAX_REQUEST_COUNT = 2;
const REPEAT_WATCH_MS = 4000;

test.describe('홈', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('가장 최신 글을 NEW 배지와 함께 맨 위에 보여줘요', async ({ page }) => {
    const featuredLink = getArticleLinkList(page).first();

    await expect(featuredLink).toBeVisible();
    await expect(featuredLink.getByText('NEW')).toBeVisible();

    await expect(
      featuredLink.getByRole('heading', {
        level: 2,
      }),
    ).not.toBeEmpty();
  });

  test('글 목록을 글 상세로 가는 링크로 보여줘요', async ({ page }) => {
    const itemList = getArticleItemList(page);

    await expect(itemList.first()).toBeVisible();
    await expect(itemList.first().getByRole('link')).toHaveAttribute('href', /^\/articles\/.+/);
  });

  test('"전체"가 선택된 태그 목록을 보여줘요', async ({ page }) => {
    const tagLinkList = getTagLinkList(page);

    await expect(tagLinkList.first()).toHaveAttribute('href', '/');
    await expect(tagLinkList.first()).toHaveAttribute('aria-current', 'page');
    expect(await tagLinkList.count()).toBeGreaterThan(1);
  });

  test('목록 끝까지 스크롤하면 다음 글을 이어서 불러와요', async ({ page }) => {
    const itemList = getArticleItemList(page);

    await expect(itemList.first()).toBeVisible();

    const initialCount = await itemList.count();

    test.skip(initialCount < PAGE_SIZE, '글이 한 페이지보다 적어 다음 페이지가 없어요.');

    await itemList.last().scrollIntoViewIfNeeded();

    await expect.poll(() => itemList.count()).toBeGreaterThan(initialCount);
  });

  test('불러온 글이 서로 겹치지 않아요', async ({ page }) => {
    const itemList = getArticleItemList(page);

    await expect(itemList.first()).toBeVisible();

    const initialCount = await itemList.count();

    test.skip(initialCount < PAGE_SIZE, '글이 한 페이지보다 적어 다음 페이지가 없어요.');

    await itemList.last().scrollIntoViewIfNeeded();
    await expect.poll(() => itemList.count()).toBeGreaterThan(initialCount);

    const hrefList = await getArticleLinkList(page).evaluateAll((linkList) =>
      linkList.map((link) => link.getAttribute('href')),
    );

    expect(new Set(hrefList).size).toBe(hrefList.length);
  });

  test('더 불러온 글을 읽고 뒤로 가면 목록과 스크롤 위치가 그대로예요', async ({ page }) => {
    const itemList = getArticleItemList(page);

    await expect(itemList.first()).toBeVisible();

    const initialCount = await itemList.count();

    test.skip(initialCount < PAGE_SIZE, '글이 한 페이지보다 적어 다음 페이지가 없어요.');

    await itemList.last().scrollIntoViewIfNeeded();
    await expect.poll(() => itemList.count()).toBeGreaterThan(initialCount);

    const loadedItem = itemList.nth(initialCount);
    const href = (await loadedItem.getByRole('link').getAttribute('href')) ?? '';

    await loadedItem.getByRole('link').click();
    await expect(page).toHaveURL(href);
    await expect(page.locator('article .prose')).not.toBeEmpty();

    const requestList: string[] = [];

    page.on('request', (request) => {
      if (request.url().includes('/api/articles')) {
        requestList.push(request.url());
      }
    });

    await page.goBack();

    await expect(page).toHaveURL('/');
    await expect(page.locator(`main li a[href="${href}"]`)).toBeInViewport();
    expect(requestList).toEqual([]);
  });
});

test.describe('다음 글을 불러오지 못했을 때', () => {
  test.use({
    serviceWorkers: 'block',
  });

  test('요청을 반복하지 않고, 다시 시도하면 이어서 불러와요', async ({ page }) => {
    let requestCount = 0;

    await page.route('**/api/articles?*', async (route) => {
      requestCount += 1;

      await route.fulfill({
        json: {
          message: 'Internal Server Error',
        },
        status: 500,
      });
    });

    await page.goto('/');

    const itemList = getArticleItemList(page);

    await expect(itemList.first()).toBeVisible();

    const initialCount = await itemList.count();

    test.skip(initialCount < PAGE_SIZE, '글이 한 페이지보다 적어 다음 페이지가 없어요.');

    await itemList.last().scrollIntoViewIfNeeded();

    const retryButton = page.getByRole('button', {
      name: '다시 시도',
    });

    await expect(retryButton).toBeVisible();
    await page.waitForTimeout(REPEAT_WATCH_MS);

    expect(requestCount).toBe(MAX_REQUEST_COUNT);
    await expect(itemList).toHaveCount(initialCount);

    await page.unroute('**/api/articles?*');

    await retryButton.click();

    await expect.poll(() => itemList.count()).toBeGreaterThan(initialCount);
  });
});
