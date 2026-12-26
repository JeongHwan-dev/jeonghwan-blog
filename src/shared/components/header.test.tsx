import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vite-plus/test';

import { Header } from './header';

import type { ReactNode } from 'react';

vi.mock('./drawer', () => ({
  DrawerSheet: ({ children, open }: { children: ReactNode; open: boolean }) =>
    open ? <dialog open>{children}</dialog> : null,
}));

const getHrefList = (container: HTMLElement) =>
  within(container)
    .getAllByRole('link')
    .map((link) => link.getAttribute('href'));

describe('Header', () => {
  it('내부 페이지는 같은 탭, 소셜 프로필은 새 탭으로 연결해요', () => {
    render(<Header />);

    const navigation = within(screen.getByRole('navigation'));

    expect(
      navigation.getByRole('link', {
        name: 'Talks',
      }),
    ).not.toHaveAttribute('target');

    expect(
      navigation.getByRole('link', {
        name: 'GitHub 프로필 보기',
      }),
    ).toHaveAttribute('target', '_blank');
  });

  it('메뉴 서랍에도 데스크톱과 같은 링크를 담아요', async () => {
    render(<Header />);

    await userEvent.click(
      screen.getByRole('button', {
        name: '메뉴 열기',
      }),
    );

    expect(getHrefList(await screen.findByRole('dialog'))).toEqual(
      getHrefList(screen.getByRole('navigation')),
    );
  });

  it('넘겨받은 검색 버튼을 그려요', () => {
    render(<Header search={<button type="button">검색</button>} />);

    expect(
      screen.getByRole('button', {
        name: '검색',
      }),
    ).toBeInTheDocument();
  });
});
