import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { ArticleSearch } from './article-search';

vi.mock('./article-search-panel', () => ({
  ArticleSearchPanel: ({ onClose }: { onClose: () => void }) => (
    <button type="button" onClick={onClose}>
      검색 닫기
    </button>
  ),
}));

const getDialog = () =>
  screen.queryByRole('dialog', {
    name: '글 검색',
  });

const openWithButton = () =>
  userEvent.click(
    screen.getByRole('button', {
      name: '글 검색',
    }),
  );

const finishClosing = () => {
  const popover = screen.getByText('검색 닫기').parentElement;

  fireEvent(
    popover!,
    new Event('webkitAnimationEnd', {
      bubbles: true,
    }),
  );
};

function showModal(this: HTMLDialogElement) {
  this.open = true;
}

function close(this: HTMLDialogElement) {
  this.open = false;
}

describe('ArticleSearch', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = close;

    render(<ArticleSearch />);
  });

  it('버튼을 누르면 열려요', async () => {
    expect(getDialog()).toBeNull();

    await openWithButton();

    expect(getDialog()).toBeInTheDocument();
  });

  it.each(['metaKey', 'ctrlKey'])('%s와 K를 함께 누르면 열려요', (modifier) => {
    fireEvent.keyDown(window, {
      key: 'k',
    });

    expect(getDialog()).toBeNull();

    fireEvent.keyDown(window, {
      key: 'K',
      [modifier]: true,
    });

    expect(getDialog()).toBeInTheDocument();
  });

  it('닫는 애니메이션이 끝난 뒤에 닫혀요', async () => {
    await openWithButton();
    await userEvent.click(screen.getByText('검색 닫기'));

    expect(getDialog()).toBeInTheDocument();

    finishClosing();

    expect(getDialog()).toBeNull();
    expect(screen.queryByText('검색 닫기')).toBeNull();
  });

  it('여는 애니메이션이 끝날 때는 닫히지 않아요', async () => {
    await openWithButton();
    finishClosing();

    expect(getDialog()).toBeInTheDocument();
  });

  it('Escape로 취소하면 애니메이션을 거쳐 닫혀요', async () => {
    await openWithButton();

    const cancelEvent = new Event('cancel', {
      cancelable: true,
    });

    fireEvent(getDialog()!, cancelEvent);

    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(getDialog()).toBeInTheDocument();

    finishClosing();

    expect(getDialog()).toBeNull();
  });

  it('브라우저가 바로 닫으면 상태도 닫힘으로 맞춰요', async () => {
    await openWithButton();

    fireEvent(getDialog()!, new Event('close'));

    expect(getDialog()).toBeNull();
  });

  it('닫히는 중에 다시 닫아도 애니메이션이 끝나면 닫혀요', async () => {
    await openWithButton();
    await userEvent.click(screen.getByText('검색 닫기'));
    await userEvent.click(screen.getByText('검색 닫기'));

    finishClosing();

    expect(getDialog()).toBeNull();
  });
});
