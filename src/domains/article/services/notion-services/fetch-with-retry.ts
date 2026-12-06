import { delay } from 'es-toolkit';

const MAX_RETRY_COUNT = 4;

const DEFAULT_RETRY_AFTER_SECONDS = 1;

const MAX_BACKOFF_MS = 10_000;

const MAX_JITTER_MS = 1000;

export const fetchWithRetry: typeof fetch = async (input, init) => {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(input, init);

    if (response.status !== 429 || attempt >= MAX_RETRY_COUNT) {
      return response;
    }

    const retryAfterSeconds =
      Number(response.headers.get('retry-after')) || DEFAULT_RETRY_AFTER_SECONDS;

    const backoffMs = Math.min(retryAfterSeconds * 1000 * 2 ** attempt, MAX_BACKOFF_MS);

    await delay(backoffMs + Math.random() * MAX_JITTER_MS);
  }
};
