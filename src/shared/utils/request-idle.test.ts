// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { requestIdle } from './request-idle';

describe('requestIdle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('requestIdleCallback이 있을 때', () => {
    it('requestIdleCallback으로 예약해요', () => {
      const requestIdleCallback = vi.fn(() => 7);
      const callback = vi.fn();

      vi.stubGlobal('requestIdleCallback', requestIdleCallback);
      vi.stubGlobal('cancelIdleCallback', vi.fn());

      requestIdle(callback);

      expect(requestIdleCallback).toHaveBeenCalledWith(callback);
    });

    it('돌려준 함수가 예약을 취소해요', () => {
      const cancelIdleCallback = vi.fn();

      vi.stubGlobal(
        'requestIdleCallback',
        vi.fn(() => 7),
      );

      vi.stubGlobal('cancelIdleCallback', cancelIdleCallback);

      requestIdle(vi.fn())();

      expect(cancelIdleCallback).toHaveBeenCalledWith(7);
    });
  });

  describe('requestIdleCallback이 없을 때', () => {
    beforeEach(() => {
      vi.stubGlobal('requestIdleCallback', undefined);
    });

    it('2초 뒤에 콜백을 실행해요', () => {
      const callback = vi.fn();

      requestIdle(callback);
      vi.advanceTimersByTime(1999);

      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);

      expect(callback).toHaveBeenCalledOnce();
    });

    it('돌려준 함수를 부르면 콜백이 실행되지 않아요', () => {
      const callback = vi.fn();

      requestIdle(callback)();
      vi.advanceTimersByTime(5000);

      expect(callback).not.toHaveBeenCalled();
    });
  });
});
