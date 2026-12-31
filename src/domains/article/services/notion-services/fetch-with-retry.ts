import { delay } from 'es-toolkit';

const MAX_RETRY_COUNT = 4;

const DEFAULT_RETRY_AFTER_SECONDS = 1;

const MAX_RETRY_AFTER_SECONDS = 30;

export const NOTION_REQUEST_TIMEOUT_MS = 270_000;

/**
 * 429(요청 한도 초과) 응답이면 대기 후 재시도하는 fetch입니다
 * @param input 요청 대상
 * @param init 요청 옵션
 * @returns 429가 아니거나 재시도를 4회까지 소진한 시점의 응답. retry-after 헤더(초, 없으면 1초, 최대 30초)에 1~2배의 무작위 배수를 곱해 기다리고, fetch 자체의 에러는 재시도 없이 그대로 던짐
 */
export const fetchWithRetry: typeof fetch = async (input, init) => {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(input, init);

    if (response.status !== 429 || attempt >= MAX_RETRY_COUNT) {
      return response;
    }

    const retryAfterSeconds = Math.min(
      Number(response.headers.get('retry-after')) || DEFAULT_RETRY_AFTER_SECONDS,
      MAX_RETRY_AFTER_SECONDS,
    );

    await delay(retryAfterSeconds * 1000 * (1 + Math.random()));
  }
};
