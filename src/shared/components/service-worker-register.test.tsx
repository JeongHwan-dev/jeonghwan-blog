import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { ServiceWorkerRegister } from './service-worker-register';

const postMessage = vi.fn();
const register = vi.fn();

describe('ServiceWorkerRegister', () => {
  beforeEach(() => {
    postMessage.mockReset();
    register.mockReset();
    register.mockResolvedValue(undefined);

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        ready: Promise.resolve({
          active: {
            postMessage,
          },
        }),
        register,
      },
    });

    performance.getEntriesByType = vi.fn(
      () =>
        [
          {
            name: 'https://blog.example.com/_next/static/app.js',
          },
          {
            name: 'https://blog.example.com/images/a.png',
          },
        ] as PerformanceEntryList,
    );
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    Reflect.deleteProperty(navigator, 'serviceWorker');
    Reflect.deleteProperty(performance, 'getEntriesByType');
  });

  it('운영 환경에서 등록하고 이미 받은 정적 파일만 캐시하게 해요', async () => {
    vi.stubEnv('NODE_ENV', 'production');

    render(<ServiceWorkerRegister />);

    await vi.waitFor(() =>
      expect(postMessage).toHaveBeenCalledWith(
        {
          type: 'CACHE_STATIC',
          urlList: ['https://blog.example.com/_next/static/app.js'],
        },
        [],
      ),
    );

    expect(register).toHaveBeenCalledWith('/sw.js', {
      scope: '/',
      updateViaCache: 'none',
    });
  });

  it('운영 환경이 아니면 등록하지 않아요', () => {
    render(<ServiceWorkerRegister />);

    expect(register).not.toHaveBeenCalled();
  });

  it('등록에 실패해도 메시지를 보내지 않고 조용히 넘어가요', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    register.mockRejectedValue(new Error('등록 실패'));

    render(<ServiceWorkerRegister />);

    await vi.waitFor(() => expect(register).toHaveBeenCalledOnce());
    expect(postMessage).not.toHaveBeenCalled();
  });
});
