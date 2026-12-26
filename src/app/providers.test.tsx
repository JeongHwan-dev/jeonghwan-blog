import { useQueryClient } from '@tanstack/react-query';
// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vite-plus/test';

import { Providers } from './providers';

import type { QueryClient } from '@tanstack/react-query';

it('서버에서는 요청마다 QueryClient를 새로 만들어요', () => {
  const queryClientSet = new Set<QueryClient>();

  function CollectQueryClient() {
    queryClientSet.add(useQueryClient());

    return null;
  }

  for (let index = 0; index < 2; index += 1) {
    renderToStaticMarkup(
      <Providers>
        <CollectQueryClient />
      </Providers>,
    );
  }

  expect(queryClientSet.size).toBe(2);
});

it('서버에서는 테마 스크립트가 바로 실행되도록 type을 붙이지 않아요', () => {
  const html = renderToStaticMarkup(<Providers>본문</Providers>);

  expect(html).toContain('<script>');
  expect(html).not.toContain('application/json');
});
