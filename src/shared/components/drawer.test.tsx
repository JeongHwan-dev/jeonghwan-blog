import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerSheet,
  DrawerTitle,
  DrawerTrigger,
} from './drawer';

const onOpenChange = vi.fn();

describe('DrawerSheet', () => {
  beforeEach(() => {
    onOpenChange.mockReset();

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        addEventListener: vi.fn(),
        matches: false,
        removeEventListener: vi.fn(),
      })),
    );

    render(
      <DrawerSheet open title="메뉴" onOpenChange={onOpenChange}>
        <a href="#talks">
          <span>Talks</span>
        </a>
        <p>설명</p>
      </DrawerSheet>,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('제목을 서랍의 이름으로 써요', () => {
    expect(
      screen.getByRole('dialog', {
        name: '메뉴',
      }),
    ).toBeInTheDocument();
  });

  it('안쪽 링크를 누르면 닫아요', () => {
    fireEvent.click(screen.getByText('Talks'));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('링크가 아닌 곳을 누르면 닫지 않아요', () => {
    fireEvent.click(screen.getByText('설명'));

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('조합용 컴포넌트로 만든 서랍을 트리거로 열고 닫기 버튼으로 닫아요', async () => {
    cleanup();
    Element.prototype.setPointerCapture = vi.fn();

    render(
      <Drawer>
        <DrawerTrigger>열기</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>설정</DrawerTitle>
            <DrawerDescription>설정을 바꿔요</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose>닫기</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>,
    );

    fireEvent.click(screen.getByText('열기'));

    const dialog = screen.getByRole('dialog', {
      name: '설정',
    });

    expect(dialog).toHaveAccessibleDescription('설정을 바꿔요');

    fireEvent.click(screen.getByText('닫기'));

    expect(dialog).toHaveAttribute('data-state', 'closed');
  });
});
