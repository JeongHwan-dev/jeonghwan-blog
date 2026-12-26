import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { TableOfContents } from './table-of-contents-card';

import type { ReactNode } from 'react';
import type { Toc } from '@stefanprobst/rehype-extract-toc';

vi.mock('@/shared/components/drawer', () => ({
  DrawerSheet: ({ children, open }: { children: ReactNode; open: boolean }) =>
    open ? <dialog open>{children}</dialog> : null,
}));

const TOC: Toc = [
  {
    children: [
      {
        depth: 3,
        id: 'child',
        value: '하위 제목',
      },
    ],
    depth: 2,
    id: 'parent',
    value: '상위 제목',
  },
];

const addHeading = (id: string, top: number) => {
  const heading = document.createElement('h2');

  heading.id = id;

  heading.getBoundingClientRect = () =>
    ({
      bottom: top + 30,
      top,
    }) as DOMRect;

  document.body.append(heading);
};

const waitForFrame = () =>
  act(async () => {
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  });

describe('TableOfContents', () => {
  beforeEach(() => {
    window.location.hash = '';
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('제목마다 그 위치로 가는 링크를 보여줘요', () => {
    render(<TableOfContents itemList={TOC} />);

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '#parent',
      '#child',
    ]);
  });

  it('화면에 보이는 첫 제목을 현재 위치로 표시해요', async () => {
    addHeading('parent', 100);
    addHeading('child', 200);

    render(<TableOfContents itemList={TOC} />);
    await waitForFrame();

    const [parentLink, childLink] = screen.getAllByRole('link');

    expect(parentLink).toHaveAttribute('aria-current', 'location');
    expect(childLink).not.toHaveAttribute('aria-current');
    expect(childLink).toHaveAttribute('data-active', 'true');
  });

  it('서랍에서 항목을 누르면 서랍을 닫은 뒤 그 제목으로 이동해요', async () => {
    render(<TableOfContents itemList={TOC} />);

    await userEvent.click(
      screen.getByRole('button', {
        name: '목차 열기',
      }),
    );

    await userEvent.click(
      within(await screen.findByRole('dialog')).getByRole('link', {
        name: '하위 제목',
      }),
    );

    expect(screen.queryByRole('dialog')).toBeNull();
    await vi.waitFor(() => expect(window.location.hash).toBe('#child'));
  });
});
