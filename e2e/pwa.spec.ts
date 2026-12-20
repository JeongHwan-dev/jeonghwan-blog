import { expect, getArticleHrefList, test } from './fixtures';

test.describe('PWA', () => {
  test.skip(({ isMobile }) => isMobile, '서비스 워커 동작은 데스크톱에서만 확인해요.');

  test('manifest와 서비스 워커를 내려줘요', async ({ request }) => {
    const manifestResponse = await request.get('/manifest.webmanifest');

    expect(manifestResponse.ok()).toBe(true);

    expect(await manifestResponse.json()).toMatchObject({
      display: 'standalone',
      start_url: '/',
    });

    const swResponse = await request.get('/sw.js');

    expect(swResponse.ok()).toBe(true);
    expect(swResponse.headers()['cache-control']).toContain('no-cache');
  });

  test('오프라인에서 읽었던 글은 다시 열리고 처음 가는 페이지는 안내를 보여줘요', async ({
    context,
    page,
  }) => {
    const [href] = await getArticleHrefList(page);

    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.goto(href);
    await expect(page.locator('article .prose')).not.toBeEmpty();

    await context.setOffline(true);

    await page.reload();
    await expect(page.locator('article .prose')).not.toBeEmpty();

    await page.goto('/talks');

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: '오프라인이에요',
      }),
    ).toBeVisible();
  });
});
