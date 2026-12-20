import { expect, getArticleItemList, getArticleLinkList, getTagLinkList, test } from './fixtures';

const PAGE_SIZE = 8;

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
});
