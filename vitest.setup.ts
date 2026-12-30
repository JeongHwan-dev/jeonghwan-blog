import { afterEach } from 'vite-plus/test';

if (typeof document !== 'undefined') {
  await import('@testing-library/jest-dom/vitest');

  const { cleanup } = await import('@testing-library/react');

  afterEach(() => {
    cleanup();
  });
}
