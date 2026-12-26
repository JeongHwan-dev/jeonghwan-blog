import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { CodeCopyButton } from './code-copy-button';

const writeTextMock = vi.fn<(text: string) => Promise<void>>();

const renderInFigure = () =>
  render(
    <figure>
      <pre>
        <code>const a = 1;</code>
      </pre>
      <CodeCopyButton />
    </figure>,
  );

const clickCopyButton = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button'));
  });
};

describe('CodeCopyButton', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    writeTextMock.mockReset();
    writeTextMock.mockResolvedValue();

    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: writeTextMock,
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('처음에는 "코드 복사하기"로 보여요', () => {
    renderInFigure();

    expect(
      screen.getByRole('button', {
        name: '코드 복사하기',
      }),
    ).toBeInTheDocument();
  });

  it('누르면 같은 figure 안의 코드를 클립보드에 써요', async () => {
    renderInFigure();

    await clickCopyButton();

    expect(writeTextMock).toHaveBeenCalledWith('const a = 1;');
  });

  it('복사에 성공하면 "복사했어요"로 바뀌어요', async () => {
    renderInFigure();

    await clickCopyButton();

    expect(
      screen.getByRole('button', {
        name: '복사했어요',
      }),
    ).toBeInTheDocument();
  });

  it('1.5초가 지나면 "코드 복사하기"로 돌아와요', async () => {
    renderInFigure();

    await clickCopyButton();

    act(() => {
      vi.advanceTimersByTime(1499);
    });

    expect(
      screen.getByRole('button', {
        name: '복사했어요',
      }),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(
      screen.getByRole('button', {
        name: '코드 복사하기',
      }),
    ).toBeInTheDocument();
  });

  it('다시 누르면 마지막으로 누른 때부터 1.5초를 다시 세요', async () => {
    renderInFigure();

    await clickCopyButton();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    await clickCopyButton();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(
      screen.getByRole('button', {
        name: '복사했어요',
      }),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(
      screen.getByRole('button', {
        name: '코드 복사하기',
      }),
    ).toBeInTheDocument();
  });

  it('클립보드 쓰기에 실패하면 "코드 복사하기"로 남아요', async () => {
    writeTextMock.mockRejectedValue(new Error('denied'));
    renderInFigure();

    await clickCopyButton();

    expect(
      screen.getByRole('button', {
        name: '코드 복사하기',
      }),
    ).toBeInTheDocument();
  });

  it('코드가 없으면 빈 문자열을 써요', async () => {
    render(<CodeCopyButton />);

    await clickCopyButton();

    expect(writeTextMock).toHaveBeenCalledWith('');
  });
});
