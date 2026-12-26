import { render, screen } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import { Separator } from './separator';

it('기본은 보조 기술에 읽히지 않는 가로 장식선이에요', () => {
  const { container } = render(<Separator />);

  expect(screen.queryByRole('separator')).toBeNull();
  expect(container.firstElementChild).toHaveAttribute('data-orientation', 'horizontal');
});
