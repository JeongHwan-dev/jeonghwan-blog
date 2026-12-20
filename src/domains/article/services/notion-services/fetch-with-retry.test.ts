// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { fetchWithRetry, NOTION_REQUEST_TIMEOUT_MS } from './fetch-with-retry';

const createResponse = (status: number, retryAfter?: string) =>
  new Response(null, {
    headers:
      retryAfter === undefined
        ? undefined
        : {
            'retry-after': retryAfter,
          },
    status,
  });

describe('fetchWithRetry', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
  });

  it('429가 아니면 응답을 바로 돌려줘요', async () => {
    fetchMock.mockResolvedValueOnce(createResponse(200));

    const response = await fetchWithRetry('https://api.notion.com');

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('429면 retry-after 초만큼 기다린 뒤 다시 요청해요', async () => {
    fetchMock
      .mockResolvedValueOnce(createResponse(429, '3'))
      .mockResolvedValueOnce(createResponse(200));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(2999);

    expect(fetchMock).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(1);

    expect((await responsePromise).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('retry-after 헤더가 없으면 1초 뒤에 다시 요청해요', async () => {
    fetchMock.mockResolvedValueOnce(createResponse(429)).mockResolvedValueOnce(createResponse(200));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(1000);

    expect((await responsePromise).status).toBe(200);
  });

  it('노션이 알려 준 시간보다 일찍 다시 요청하지 않아요', async () => {
    fetchMock
      .mockResolvedValueOnce(createResponse(429, '15'))
      .mockResolvedValueOnce(createResponse(200));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(14_999);

    expect(fetchMock).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(1);

    expect((await responsePromise).status).toBe(200);
  });

  it('동시에 재시도가 몰리지 않도록 기다리는 시간을 최대 두 배까지 무작위로 늘려요', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    fetchMock
      .mockResolvedValueOnce(createResponse(429, '2'))
      .mockResolvedValueOnce(createResponse(200));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(2999);

    expect(fetchMock).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(1);

    expect((await responsePromise).status).toBe(200);
  });

  it('retry-after가 30초보다 길면 30초만 기다려요', async () => {
    fetchMock
      .mockResolvedValueOnce(createResponse(429, '600'))
      .mockResolvedValueOnce(createResponse(200));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(29_999);

    expect(fetchMock).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(1);

    expect((await responsePromise).status).toBe(200);
  });

  it('네 번 재시도해도 429면 그 응답을 돌려줘요', async () => {
    fetchMock.mockImplementation(async () => createResponse(429, '1'));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(4000);

    expect((await responsePromise).status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it('계속 429여도 노션 클라이언트의 요청 타임아웃 안에 포기해요', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    fetchMock.mockImplementation(async () => createResponse(429, '600'));

    let isSettled = false;

    const responsePromise = fetchWithRetry('https://api.notion.com').then((response) => {
      isSettled = true;

      return response;
    });

    await vi.advanceTimersByTimeAsync(NOTION_REQUEST_TIMEOUT_MS - 1);

    expect(isSettled).toBe(true);
    expect((await responsePromise).status).toBe(429);
  });

  it('요청 인자를 그대로 넘겨요', async () => {
    const init = {
      method: 'POST',
    };

    fetchMock.mockResolvedValueOnce(createResponse(200));

    await fetchWithRetry('https://api.notion.com', init);

    expect(fetchMock).toHaveBeenCalledWith('https://api.notion.com', init);
  });
});
