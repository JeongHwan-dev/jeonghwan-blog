// @vitest-environment node
import { expect, it } from 'vite-plus/test';

import robots from './robots';

it('모든 페이지의 수집을 허용하고 sitemap 주소를 알려줘요', () => {
  expect(robots()).toEqual({
    rules: {
      allow: '/',
      userAgent: '*',
    },
    sitemap: 'https://blog.example.com/sitemap.xml',
  });
});
