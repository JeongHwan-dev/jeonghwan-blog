import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

import { ThemeToggleButton } from './theme-toggle-button';

const setThemeMock = vi.fn();

vi.mock('next-themes', () => ({
  useTheme: () => ({
    resolvedTheme: 'dark',
    setTheme: setThemeMock,
    theme: 'system',
  }),
}));

describe('ThemeToggleButton', () => {
  it('시스템 테마가 다크면 한 번 눌러 라이트로 바꿔요', () => {
    render(<ThemeToggleButton />);

    fireEvent.click(
      screen.getByRole('button', {
        name: '테마 변경',
      }),
    );

    expect(setThemeMock).toHaveBeenCalledWith('light');
  });
});
