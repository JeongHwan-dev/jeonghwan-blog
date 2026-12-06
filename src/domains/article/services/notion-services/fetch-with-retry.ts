import { delay } from 'es-toolkit';

const MAX_RETRY_COUNT = 4;

const DEFAULT_RETRY_AFTER_SECONDS = 1;

const MAX_RETRY_AFTER_SECONDS = 30;

export const NOTION_REQUEST_TIMEOUT_MS = 270_000;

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
