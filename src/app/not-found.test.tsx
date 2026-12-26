import { render, screen } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import NotFoundPage, { metadata } from './not-found';

it('안내와 홈으로 가는 링크를 보여주고 검색 엔진에 색인되지 않아요', () => {
  render(<NotFoundPage />);

  expect(
    screen.getByRole('heading', {
      name: '페이지를 찾지 못했어요',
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
