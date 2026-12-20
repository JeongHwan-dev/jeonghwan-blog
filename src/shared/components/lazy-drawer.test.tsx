import type { ReactNode } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { LazyDrawer } from './lazy-drawer';

const { drawerModuleLoaded, requestIdleMock } = vi.hoisted(() => ({
  drawerModuleLoaded: vi.fn(),
  requestIdleMock: vi.fn(() => vi.fn()),
}));

interface DrawerSheetStubProps {
  children: ReactNode;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  title: ReactNode;
}

vi.mock('./drawer', () => {
  drawerModuleLoaded();

  return {
    DrawerSheet: ({ children, onOpenChange, open, title }: DrawerSheetStubProps) =>
      open ? (
        <dialog open>
          <h2>{title}</h2>
          {children}
          <button type="button" onClick={() => onOpenChange(false)}>
            닫기
          </button>
        </dialog>
      ) : null,
  };
});

vi.mock('@/shared/utils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/utils')>()),
  requestIdle: requestIdleMock,
}));

const renderLazyDrawer = (props: Partial<Parameters<typeof LazyDrawer>[0]> = {}) =>
  render(
    <LazyDrawer title="메뉴" trigger="열기" triggerLabel="메뉴 열기" {...props}>
      <a href="https://example.com/talks">Talks</a>
    </LazyDrawer>,
  );

const getTrigger = () =>
  screen.getByRole('button', {
    name: '메뉴 열기',
  });

const makeTriggerVisible = () =>
  vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);

describe('LazyDrawer', () => {
  beforeEach(() => {
    requestIdleMock.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('포인터가 트리거에 닿기 전에는 서랍 모듈을 불러오지 않고, 닿으면 불러와요', async () => {
    renderLazyDrawer();

    expect(drawerModuleLoaded).not.toHaveBeenCalled();

    fireEvent.pointerEnter(getTrigger());

    await vi.waitFor(() => expect(drawerModuleLoaded).toHaveBeenCalledOnce());
  });

  it('열기 전에는 서랍을 그리지 않아요', () => {
    renderLazyDrawer();

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(getTrigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('트리거를 누르면 서랍이 열려요', async () => {
    renderLazyDrawer();

    await userEvent.click(getTrigger());

    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: '메뉴',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: 'Talks',
      }),
    ).toBeInTheDocument();

    expect(getTrigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('서랍이 닫히면 다시 누를 수 있어요', async () => {
    renderLazyDrawer();

    await userEvent.click(getTrigger());

    await userEvent.click(
      await screen.findByRole('button', {
        name: '닫기',
      }),
    );

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(getTrigger()).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(getTrigger());

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('open을 넘기면 그 값을 따르고 바꾸려 할 때 onOpenChange를 불러요', async () => {
    const onOpenChange = vi.fn();

    renderLazyDrawer({
      onOpenChange,
      open: false,
    });

    await userEvent.click(getTrigger());

    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('open이 true로 바뀌면 서랍을 그려요', async () => {
    const { rerender } = renderLazyDrawer({
      onOpenChange: vi.fn(),
      open: false,
    });

    await userEvent.click(getTrigger());

    rerender(
      <LazyDrawer open title="메뉴" trigger="열기" triggerLabel="메뉴 열기" onOpenChange={vi.fn()}>
        <a href="https://example.com/talks">Talks</a>
      </LazyDrawer>,
    );

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('트리거를 누르지 않아도 open이 true면 서랍을 그려요', async () => {
    const { rerender } = renderLazyDrawer({
      onOpenChange: vi.fn(),
      open: false,
    });

    rerender(
      <LazyDrawer open title="메뉴" trigger="열기" triggerLabel="메뉴 열기" onOpenChange={vi.fn()}>
        <a href="https://example.com/talks">Talks</a>
      </LazyDrawer>,
    );

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('트리거가 화면에 보이면 한가한 시점에 서랍 모듈을 미리 받도록 예약해요', () => {
    makeTriggerVisible();

    renderLazyDrawer();

    expect(requestIdleMock).toHaveBeenCalledOnce();
  });

  it('트리거가 화면에 보이지 않으면 예약하지 않아요', () => {
    renderLazyDrawer();

    expect(requestIdleMock).not.toHaveBeenCalled();
  });

  it('언마운트하면 예약을 취소해요', () => {
    const cancel = vi.fn();

    requestIdleMock.mockReturnValueOnce(cancel);
    makeTriggerVisible();

    renderLazyDrawer().unmount();

    expect(cancel).toHaveBeenCalledOnce();
  });
});
