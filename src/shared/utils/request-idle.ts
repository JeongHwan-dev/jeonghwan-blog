const FALLBACK_DELAY = 2000;

/**
 * 브라우저가 한가할 때 콜백을 실행합니다 (requestIdleCallback이 없으면 일정 시간 뒤에 실행)
 * @param callback 한가한 시점에 실행할 함수
 * @returns 예약을 취소하는 함수
 */
export function requestIdle(callback: () => void): () => void {
  if (typeof requestIdleCallback === 'undefined') {
    const timeout = setTimeout(callback, FALLBACK_DELAY);

    return () => clearTimeout(timeout);
  }

  const idleCallback = requestIdleCallback(callback);

  return () => cancelIdleCallback(idleCallback);
}
