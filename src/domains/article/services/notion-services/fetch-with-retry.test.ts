// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fetchWithRetry } from './fetch-with-retry';

const createResponse = (status: number, retryAfter?: string) =>
  new Response(null, {
    headers: retryAfter === undefined ? undefined : { 'retry-after': retryAfter },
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

  it('다시 429면 기다리는 시간을 두 배씩 늘려요', async () => {
    fetchMock
      .mockResolvedValueOnce(createResponse(429, '2'))
      .mockResolvedValueOnce(createResponse(429, '2'))
      .mockResolvedValueOnce(createResponse(200));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(2000);

    expect(fetchMock).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(3999);

    expect(fetchMock).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(1);

    expect((await responsePromise).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('동시에 재시도가 몰리지 않도록 기다리는 시간에 최대 1초를 무작위로 더해요', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    fetchMock
      .mockResolvedValueOnce(createResponse(429, '2'))
      .mockResolvedValueOnce(createResponse(200));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(2499);

    expect(fetchMock).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(1);

    expect((await responsePromise).status).toBe(200);
  });

  it('한 번에 기다리는 시간은 10초를 넘지 않아요', async () => {
    fetchMock
      .mockResolvedValueOnce(createResponse(429, '30'))
      .mockResolvedValueOnce(createResponse(200));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(9999);

    expect(fetchMock).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(1);

    expect((await responsePromise).status).toBe(200);
  });

  it('네 번 재시도해도 429면 그 응답을 돌려줘요', async () => {
    fetchMock.mockImplementation(async () => createResponse(429, '1'));

    const responsePromise = fetchWithRetry('https://api.notion.com');

    await vi.advanceTimersByTimeAsync(15_000);

    expect((await responsePromise).status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it('계속 429여도 노션 클라이언트의 요청 타임아웃(60초) 안에 포기해요', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    fetchMock.mockImplementation(async () => createResponse(429, '30'));

    let isSettled = false;
    const responsePromise = fetchWithRetry('https://api.notion.com').then((response) => {
      isSettled = true;

      return response;
    });

    await vi.advanceTimersByTimeAsync(45_000);

    expect(isSettled).toBe(true);
    expect((await responsePromise).status).toBe(429);
  });

  it('요청 인자를 그대로 넘겨요', async () => {
    const init = { method: 'POST' };

    fetchMock.mockResolvedValueOnce(createResponse(200));

    await fetchWithRetry('https://api.notion.com', init);

    expect(fetchMock).toHaveBeenCalledWith('https://api.notion.com', init);
  });
});
