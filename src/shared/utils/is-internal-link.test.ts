import { describe, expect, it } from 'vite-plus/test';

import { isInternalLink } from './is-internal-link';

describe('isInternalLink', () => {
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
