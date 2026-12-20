import { expect, test } from './fixtures';

test.describe('헤더', () => {
  test('테마 버튼을 누르면 밝은 테마와 어두운 테마가 바뀌고, 새로고침해도 유지돼요', async ({
    page,
  }) => {
    await page.goto('/');

    const html = page.locator('html');
    const wasDark = await html.evaluate((element) => element.classList.contains('dark'));

    await page
      .getByRole('button', {
        name: '테마 변경',
      })
      .click();

    const expectedClass = wasDark ? /(^|\s)light(\s|$)/ : /(^|\s)dark(\s|$)/;

    await expect(html).toHaveClass(expectedClass);

    await page.reload();

    await expect(html).toHaveClass(expectedClass);
  });

  test('데스크톱에서는 헤더 링크로 발표 목록에 가요', async ({ isMobile, page }) => {
    test.skip(isMobile, '데스크톱 헤더 시나리오예요.');

    await page.goto('/');

    await page
      .getByRole('banner')
      .getByRole('link', {
        name: 'Talks',
      })
      .click();

    await expect(page).toHaveURL('/talks');

    await expect(
      page.getByRole('button', {
        name: '메뉴 열기',
      }),
    ).toBeHidden();
  });

  test('모바일에서는 메뉴 서랍을 열어 이동하고, 이동하면 서랍이 닫혀요', async ({
    isMobile,
    page,
  }) => {
    test.skip(!isMobile, '모바일 메뉴 서랍 시나리오예요.');

    await page.goto('/');

    const trigger = page.getByRole('button', {
      name: '메뉴 열기',
    });

    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.click();

    const drawer = page.getByRole('dialog');

    await expect(drawer).toBeVisible();

    await expect(
      drawer.getByRole('link', {
        name: 'Posts',
      }),
    ).toBeVisible();

    await drawer
      .getByRole('link', {
        name: 'Talks',
      })
      .click();

    await expect(page).toHaveURL('/talks');
    await expect(drawer).toBeHidden();
  });

  test('모바일 메뉴 서랍은 Escape로 닫혀요', async ({ isMobile, page }) => {
    test.skip(!isMobile, '모바일 메뉴 서랍 시나리오예요.');

    await page.goto('/');

    await page
      .getByRole('button', {
        name: '메뉴 열기',
      })
      .click();

    const drawer = page.getByRole('dialog');

    await expect(drawer).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(drawer).toBeHidden();
  });

  test('로고를 누르면 홈으로 돌아와요', async ({ page }) => {
    await page.goto('/talks');

    await page
      .getByRole('banner')
      .getByRole('link', {
        name: /Jeonghwan's Blog/,
      })
      .click();

    await expect(page).toHaveURL('/');
  });
});
