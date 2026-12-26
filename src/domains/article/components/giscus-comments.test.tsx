import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const { useThemeMock } = vi.hoisted(() => ({
  useThemeMock: vi.fn(),
}));

vi.mock('@giscus/react', () => ({
  default: ({ repo, theme }: { repo: string; theme: string }) => (
    <div data-testid="giscus" data-repo={repo} data-theme={theme} />
  ),
}));

vi.mock('next-themes', () => ({
  useTheme: useThemeMock,
}));

const renderGiscusComments = async () => {
  const { GiscusComments } = await import('./giscus-comments');

  render(<GiscusComments />);
};

describe('GiscusComments', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_GISCUS_REPOSITORY', 'owner/repository');
    vi.stubEnv('NEXT_PUBLIC_GISCUS_REPOSITORY_ID', 'repository-id');
    vi.stubEnv('NEXT_PUBLIC_GISCUS_CATEGORY_ID', 'category-id');

    useThemeMock.mockReturnValue({
      resolvedTheme: 'light',
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(['light', 'dark'])('%s 테마에 맞춰 댓글을 보여줘요', async (resolvedTheme) => {
    useThemeMock.mockReturnValue({
      resolvedTheme,
    });

    await renderGiscusComments();

    expect(screen.getByTestId('giscus')).toHaveAttribute('data-repo', 'owner/repository');
    expect(screen.getByTestId('giscus')).toHaveAttribute('data-theme', resolvedTheme);
  });

  it.each([
    ['NEXT_PUBLIC_GISCUS_REPOSITORY', undefined],
    ['NEXT_PUBLIC_GISCUS_REPOSITORY', 'owner'],
    ['NEXT_PUBLIC_GISCUS_REPOSITORY_ID', undefined],
    ['NEXT_PUBLIC_GISCUS_CATEGORY_ID', undefined],
  ])('%s가 %s이면 댓글을 그리지 않아요', async (name, value) => {
    vi.stubEnv(name, value);

    await renderGiscusComments();

    expect(screen.queryByTestId('giscus')).toBeNull();
  });
});
