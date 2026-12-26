import { render } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import ArticleLoadingPage from './loading';

it('글을 불러오는 동안 썸네일과 본문 자리에 스켈레톤을 보여줘요', () => {
  const { container } = render(<ArticleLoadingPage />);

  expect(container.querySelector('.aspect-video[data-slot="skeleton"]')).toBeInTheDocument();
  expect(container.querySelectorAll('.prose [data-slot="skeleton"]')).toHaveLength(9);
});
