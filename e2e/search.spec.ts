import type { Locator, Page } from '@playwright/test';

import { expect, getArticleLinkList, test } from './fixtures';

const openSearchDialog = async (page: Page, useShortcut = false): Promise<Locator> => {
  const dialog = page.getByRole('dialog', {
    name: '글 검색',
  });

  await expect(async () => {
    if (useShortcut) {
      await page.keyboard.press('ControlOrMeta+k');
    } else {
      await page
        .getByRole('button', {
          name: '글 검색',
        })
        .click({
          timeout: 1000,
        });
    }

    await expect(dialog).toBeVisible({
      timeout: 1000,
    });
  }).toPass();

  return dialog;
};

test.describe('글 검색', () => {
  test('검색 창에서 글 제목으로 찾아 이동하고, 이동하면 창이 닫혀요', async ({
    isMobile,
    page,
  }) => {
    await page.goto('/');

    const articleLink = getArticleLinkList(page).first();
    const title = ((await articleLink.getAttribute('aria-label')) ?? '').replace(/ 글 읽기$/, '');
    const href = (await articleLink.getAttribute('href')) ?? '';

    const dialog = await openSearchDialog(page, !isMobile);

    await expect(
      dialog.getByRole('textbox', {
        name: '검색어',
      }),
    ).toBeFocused();

    await page.keyboard.type(title);

    const firstResult = dialog
      .getByRole('list', {
        name: '검색 결과',
      })
      .getByRole('link')
      .first();

    await expect(firstResult).toHaveAttribute('href', href);
    await expect(firstResult.locator('mark').first()).toHaveText(title);

    if (isMobile) {
      await firstResult.click();
    } else {
      await page.keyboard.press('Enter');
    }

    await expect(page).toHaveURL(href);
    await expect(dialog).toBeHidden();
  });

  test('맞는 글이 없으면 안내 문구를 보여 주고, Escape로 닫혀요', async ({ page }) => {
    await page.goto('/');

    const dialog = await openSearchDialog(page);

    await dialog
      .getByRole('textbox', {
        name: '검색어',
      })
      .fill('존재하지않는검색어zzz');

    await expect(dialog.getByText(/에 맞는 글이 없어요$/)).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(dialog).toBeHidden();
  });

  test('바깥을 누르면 닫혀요', async ({ page }) => {
    await page.goto('/');

    const dialog = await openSearchDialog(page);

    const { height, width } = page.viewportSize() ?? {
      height: 0,
      width: 0,
    };

    await page.mouse.click(width / 2, height - 10);

    await expect(dialog).toBeHidden();
  });
});
