import { screen, within } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import { renderServer } from '@/test/render-server';
import RootLayout from './layout';

it('본문을 헤더와 푸터 사이에 한국어 문서로 그려요', async () => {
  const html = await renderServer(
    <RootLayout>
      <p>본문이에요</p>
    </RootLayout>,
  );

  expect(html).toContain('<html lang="ko"');
  expect(within(screen.getByRole('main')).getByText('본문이에요')).toBeInTheDocument();
  expect(screen.getByRole('contentinfo')).toHaveTextContent('All rights reserved.');

  expect(
    within(screen.getByRole('banner')).getByRole('button', {
      name: '글 검색',
    }),
  ).toBeInTheDocument();
});
