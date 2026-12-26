import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vite-plus/test';

import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from './button-group';

it('버튼, 글자, 구분선을 한 그룹으로 묶어요', () => {
  render(
    <ButtonGroup aria-label="정렬">
      <button type="button">최신순</button>
      <ButtonGroupSeparator decorative={false} />
      <ButtonGroupText>또는</ButtonGroupText>
      <ButtonGroupText asChild>
        <label htmlFor="keyword">검색어</label>
      </ButtonGroupText>
    </ButtonGroup>,
  );

  const group = within(
    screen.getByRole('group', {
      name: '정렬',
    }),
  );

  expect(group.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
  expect(group.getByText('또는').tagName).toBe('DIV');
  expect(group.getByText('검색어').tagName).toBe('LABEL');
});
