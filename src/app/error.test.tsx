import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vite-plus/test';

import ErrorPage from './error';

it('오류 화면에서 다시 시도를 누르면 retry를 불러요', async () => {
  const retry = vi.fn();

  render(<ErrorPage retry={retry} />);

  expect(
    screen.getByRole('heading', {
      name: '오류가 발생했어요',
    }),
  ).toBeInTheDocument();

  await userEvent.click(
    screen.getByRole('button', {
      name: '페이지 다시 로드하기',
    }),
  );

  expect(retry).toHaveBeenCalledOnce();
});
