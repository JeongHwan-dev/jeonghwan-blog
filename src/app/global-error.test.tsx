import { screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vite-plus/test';

import { renderServer } from '@/test/render-server';
import GlobalErrorPage from './global-error';

it('루트 레이아웃 없이도 한국어 문서로 오류 화면을 그려요', async () => {
  const html = await renderServer(<GlobalErrorPage retry={vi.fn()} />);

  expect(html).toContain('<html lang="ko"');

  const main = within(screen.getByRole('main'));

  expect(
    main.getByRole('heading', {
      name: '오류가 발생했어요',
    }),
  ).toBeInTheDocument();

  expect(
    main.getByRole('button', {
      name: '페이지 다시 로드하기',
    }),
  ).toBeInTheDocument();
});
