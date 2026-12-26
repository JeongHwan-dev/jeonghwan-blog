import { render, screen } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import { Badge } from './badge';

it('asChild면 자식 요소에 배지 스타일을 입혀요', () => {
  render(
    <Badge asChild>
      <a href="https://example.com/react">React</a>
    </Badge>,
  );

  expect(
    screen.getByRole('link', {
      name: 'React',
    }),
  ).toHaveAttribute('data-slot', 'badge');
});
