// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { isInternalLink } from './is-internal-link';

describe('isInternalLink', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('사이트 주소가 없어도 경로와 해시는 내부 링크예요', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', undefined);

    const isInternalLinkModule = await import('./is-internal-link');

    expect(isInternalLinkModule.isInternalLink('/talks')).toBe(true);
    expect(isInternalLinkModule.isInternalLink('#section')).toBe(true);
  });

  it.each(['#section', '/articles/hello', 'https://blog.example.com/talks'])(
    '%s 는 내부 링크예요',
    (href) => {
      expect(isInternalLink(href)).toBe(true);
    },
  );

  it.each(['https://github.com', 'http://example.org/blog.example.com', 'mailto:me@example.com'])(
    '%s 는 외부 링크예요',
    (href) => {
      expect(isInternalLink(href)).toBe(false);
    },
  );
});
