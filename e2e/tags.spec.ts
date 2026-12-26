import { expect, getArticleItemList, getTagLinkList, test } from './fixtures';

const getFirstTag = async (page: Parameters<typeof getTagLinkList>[0]) => {
  await page.goto('/');

  const tagLink = getTagLinkList(page).nth(1);
  const href = (await tagLink.getAttribute('href')) ?? '';

  const name = (await tagLink.locator('span').first().textContent()) ?? '';

  return {
    href,
    name,
    tagLink,
  };
};

test.describe('태그', () => {
  test('태그를 누르면 그 태그의 글 목록으로 이동해요', async ({ page }) => {
    const { href, name, tagLink } = await getFirstTag(page);

    await tagLink.click();

    await expect(page).toHaveURL(href);

    await expect(
      page.getByRole('heading', {
        level: 1,
      }),
    ).toHaveText(`${name} 관련 글`);

    await expect(getArticleItemList(page).first()).toBeVisible();
  });

  test('이동한 태그가 선택된 상태로 보여요', async ({ page }) => {
    const { href } = await getFirstTag(page);

    await page.goto(href);

    await expect(getTagLinkList(page).nth(1)).toHaveAttribute('aria-current', 'page');
    await expect(getTagLinkList(page).first()).not.toHaveAttribute('aria-current', 'page');
  });

  test('태그 페이지의 canonical은 홈이 아니라 자기 주소예요', async ({ page }) => {
    const { href } = await getFirstTag(page);

    await page.goto(href);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');

    expect(new URL(canonical ?? '').pathname).toBe(href);
  });

  test('태그 페이지에는 NEW 배지가 붙은 대표 글이 없어요', async ({ page }) => {
    const { href } = await getFirstTag(page);

    await page.goto(href);

    await expect(getArticleItemList(page).first()).toBeVisible();

    await expect(
      page.getByText('NEW', {
        exact: true,
      }),
    ).toHaveCount(0);
  });

  test('"전체"를 누르면 홈으로 돌아와요', async ({ page }) => {
    const { href } = await getFirstTag(page);

    await page.goto(href);
    await getTagLinkList(page).first().click();

    await expect(page).toHaveURL('/');
  });

  test('예전 주소 /?tag= 는 태그 페이지로 옮겨 줘요', async ({ page }) => {
    const { href, name } = await getFirstTag(page);

    await page.goto(`/?tag=${encodeURIComponent(name)}`);

    expect(new URL(page.url()).pathname).toBe(href);
  });

  test('태그 주소는 소문자와 하이픈으로만 써요', async ({ page }) => {
    await page.goto('/');
    await expect(getTagLinkList(page).nth(1)).toBeVisible();

    const hrefList = await getTagLinkList(page).evaluateAll((linkList) =>
      linkList.slice(1).map((link) => decodeURIComponent(link.getAttribute('href') ?? '')),
    );

    expect(hrefList.length).toBeGreaterThan(0);

    for (const href of hrefList) {
      expect(href).toMatch(/^\/tags\/[\p{Ll}\p{Lo}\p{N}-]+$/u);
    }
  });

  test('/tags/전체 는 홈으로 보내요', async ({ page }) => {
    await page.goto(`/tags/${encodeURIComponent('전체')}`);

    expect(new URL(page.url()).pathname).toBe('/');
  });

  test('없는 태그는 404 페이지를 보여줘요', async ({ page }) => {
    const response = await page.goto('/tags/this-tag-does-not-exist');

    expect(response?.status()).toBe(404);

    await expect(
      page.getByRole('heading', {
        name: '페이지를 찾지 못했어요',
      }),
    ).toBeVisible();
  });

  test('예전 주소 /?tag= 의 태그가 없으면 홈으로 보내요', async ({ page }) => {
    await page.goto('/?tag=this-tag-does-not-exist');

    const { pathname, search } = new URL(page.url());

    expect(pathname + search).toBe('/');
  });
});
