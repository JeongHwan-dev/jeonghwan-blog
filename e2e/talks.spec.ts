import { expect, test } from './fixtures';

test.describe('발표', () => {
  test('발표 목록에서 발표를 누르면 상세로 이동해요', async ({ page }) => {
    await page.goto('/talks');

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: '발표',
      }),
    ).toBeVisible();

    const talkLink = page
      .getByRole('link', {
        name: /발표 보기$/,
      })
      .first();

    const title = ((await talkLink.getAttribute('aria-label')) ?? '').replace(/ 발표 보기$/, '');

    await talkLink.click();

    await expect(page).toHaveURL(/\/talks\/.+/);

    await expect(
      page.getByRole('heading', {
        level: 1,
      }),
    ).toHaveText(title);
  });

  test('영상은 재생 버튼을 누른 뒤에야 불러와요', async ({ page }) => {
    await page.goto('/talks');

    const hrefList = await page
      .getByRole('link', {
        name: /발표 보기$/,
      })
      .evaluateAll((linkList) => linkList.map((link) => link.getAttribute('href') ?? ''));

    const playButton = page.getByRole('button', {
      name: /영상 재생$/,
    });

    let hasVideo = false;

    for (const href of hrefList) {
      await page.goto(href);

      if ((await playButton.count()) > 0) {
        hasVideo = true;
        break;
      }
    }

    test.skip(!hasVideo, '영상이 있는 발표가 없어요.');

    await expect(page.locator('iframe[src*="youtube.com"]')).toHaveCount(0);

    await playButton.click();

    await expect(page.locator('iframe[src*="youtube.com/embed"]')).toHaveAttribute(
      'src',
      /autoplay=1/,
    );

    await expect(playButton).toHaveCount(0);
  });

  test('없는 발표 주소는 404 페이지를 보여줘요', async ({ page }) => {
    const response = await page.goto('/talks/this-talk-does-not-exist');

    expect(response?.status()).toBe(404);
  });

  test('발표 상세의 canonical은 홈이 아니라 자기 주소예요', async ({ page }) => {
    await page.goto('/talks');

    const href =
      (await page
        .getByRole('link', {
          name: /발표 보기$/,
        })
        .first()
        .getAttribute('href')) ?? '';

    await page.goto(href);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');

    expect(new URL(canonical ?? '').pathname).toBe(href);
  });
});
