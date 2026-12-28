import { render, screen } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import { TALK_LIST } from '@/domains/author/constants';
import TalksPage, { metadata } from './page';

it('모든 발표를 상세 페이지 링크로 보여줘요', () => {
  render(<TalksPage />);

  expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
    TALK_LIST.map(({ slug }) => `/talks/${slug}`),
  );

  expect(metadata.alternates?.canonical).toBe('/talks');
  expect(metadata.openGraph?.url).toBe('/talks');
});
