// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

it('사이트 주소를 메타데이터의 기준 주소로 써요', async () => {
  const { metadata } = await import('./metadata');

  expect(metadata.metadataBase).toEqual(new URL('https://blog.example.com'));
});

it.each([undefined, 'blog.example.com'])('사이트 주소가 %s이면 오류를 던져요', async (siteUrl) => {
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', siteUrl);

  await expect(import('./metadata')).rejects.toThrow(
    'NEXT_PUBLIC_SITE_URL이 올바른 URL이 아니에요',
  );
});
