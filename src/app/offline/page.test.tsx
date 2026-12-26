import { render, screen } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import OfflinePage, { metadata } from './page';

it('안내와 홈으로 가는 링크를 보여주고 검색 엔진에 색인되지 않아요', () => {
  render(<OfflinePage />);

  expect(
    screen.getByRole('heading', {
      name: '오프라인이에요',
    }),
  ).toBeInTheDocument();

  expect(
    screen.getByRole('link', {
      name: '홈으로 가기',
    }),
  ).toHaveAttribute('href', '/');

  expect(metadata.robots).toEqual({
    follow: false,
    index: false,
  });

  expect(metadata.alternates?.canonical).toBeNull();
});
