import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { ThemeToggleButton } from './theme-toggle-button';

const { setThemeMock, useThemeMock } = vi.hoisted(() => ({
  setThemeMock: vi.fn(),
  useThemeMock: vi.fn(),
}));

vi.mock('next-themes', () => ({
  useTheme: useThemeMock,
}));

describe('ThemeToggleButton', () => {
  beforeEach(() => {
    setThemeMock.mockReset();
  });

  it.each([
    ['dark', 'light'],
    ['light', 'dark'],
  ])('시스템 테마가 %s면 한 번 눌러 %s로 바꿔요', (resolvedTheme, nextTheme) => {
    useThemeMock.mockReturnValue({
      resolvedTheme,
      setTheme: setThemeMock,
      theme: 'system',
    });

    render(<ThemeToggleButton />);

    fireEvent.click(
      screen.getByRole('button', {
        name: '테마 변경',
      }),
    );

    expect(setThemeMock).toHaveBeenCalledWith(nextTheme);
  });
});
