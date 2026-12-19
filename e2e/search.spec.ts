import { expect, getArticleLinkList, test } from './fixtures';

test.describe('글 검색', () => {
  test('검색 서랍에서 글 제목으로 찾아 상세로 이동하고, 이동하면 서랍이 닫혀요', async ({
    isMobile,
    page,
  }) => {
    await page.goto('/');

    const articleLink = getArticleLinkList(page).first();
    const title = ((await articleLink.getAttribute('aria-label')) ?? '').replace(/ 글 읽기$/, '');
    const href = (await articleLink.getAttribute('href')) ?? '';

    if (isMobile) {
      await page.getByRole('button', { name: '글 검색' }).click();
    } else {
      await page.keyboard.press('ControlOrMeta+k');
    }

    const drawer = page.getByRole('dialog');

    await expect(drawer).toBeVisible();

    await expect(drawer.getByRole('searchbox', { name: '검색어' })).toBeFocused();

    await page.keyboard.type(title);
    await drawer.getByRole('list', { name: '검색 결과' }).getByRole('link').first().click();

    await expect(page).toHaveURL(href);
    await expect(drawer).toBeHidden();
  });

  test('맞는 글이 없으면 안내 문구를 보여 줘요', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '글 검색' }).click();

    const drawer = page.getByRole('dialog');

    await drawer.getByRole('searchbox', { name: '검색어' }).fill('존재하지않는검색어zzz');

    await expect(drawer.getByText(/에 맞는 글이 없어요$/)).toBeVisible();
  });
});
