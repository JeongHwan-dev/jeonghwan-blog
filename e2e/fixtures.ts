import { test as base, expect } from '@playwright/test';

import type { Locator, Page } from '@playwright/test';

const BLOCKED_HOST_PATTERN = /(youtube\.com|youtube-nocookie\.com|giscus\.app|cdn\.jsdelivr\.net)/;

const NETWORK_ERROR_PATTERN = /^Failed to load resource/;

interface AutoFixtures {
  blockExternalRequests: void;
  failOnBrowserError: void;
}

const test = base.extend<AutoFixtures>({
  blockExternalRequests: [
    async ({ page }, use) => {
      await page.route(BLOCKED_HOST_PATTERN, (route) => route.abort());
      await use();
    },
    {
      auto: true,
    },
  ],
  failOnBrowserError: [
    async ({ page }, use) => {
      const errorList: string[] = [];

      page.on('pageerror', (error) => {
        errorList.push(error.stack ?? error.message);
      });

      page.on('console', (message) => {
        if (message.type() === 'error' && !NETWORK_ERROR_PATTERN.test(message.text())) {
          errorList.push(message.text());
        }
      });

      await use();

      expect(errorList, '브라우저 오류가 없어야 해요').toEqual([]);
    },
    {
      auto: true,
    },
  ],
});

const getArticleLinkList = (page: Page): Locator =>
  page.getByRole('link', {
    name: /글 읽기$/,
  });

const getArticleItemList = (page: Page): Locator =>
  page.getByRole('listitem').filter({
    has: getArticleLinkList(page),
  });

const getTagLinkList = (page: Page): Locator =>
  page
    .getByRole('navigation', {
      name: '태그 목록',
    })
    .getByRole('link');

const getArticleHrefList = async (page: Page): Promise<string[]> => {
  await page.goto('/');

  const hrefList = await getArticleLinkList(page).evaluateAll((linkList) =>
    linkList.map((link) => link.getAttribute('href') ?? ''),
  );

  return hrefList.filter(Boolean);
};

export { expect, getArticleHrefList, getArticleItemList, getArticleLinkList, getTagLinkList, test };
