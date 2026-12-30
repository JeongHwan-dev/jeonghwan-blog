// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test';

import {
  getDotDistance,
  getRail,
  getRailBottom,
  getRailTop,
  getTextIndent,
  ROW_HEIGHT,
} from './table-of-contents-rail';

const createItemList = (depthList: number[]) =>
  depthList.map((depth, index) => ({
    depth,
    id: `heading-${index}`,
    value: `제목 ${index}`,
  }));

describe('getRail', () => {
  it('항목 수에 비례한 높이를 돌려줘요', () => {
    expect(getRail(createItemList([0, 1, 0])).height).toBe(ROW_HEIGHT * 3);
  });

  it('항목이 없으면 빈 경로를 돌려줘요', () => {
    expect(getRail([])).toMatchObject({
      height: 0,
      offsetList: [],
      path: '',
    });
  });

  it('첫 항목의 위쪽에서 경로를 시작해요', () => {
    const { path } = getRail(createItemList([0, 0]));

    expect(path.startsWith(`M4.5 ${getRailTop(0)}`)).toBe(true);
  });

  it('깊이가 같은 항목만 있어도 항목 사이를 곡선으로 이어요', () => {
    const { path } = getRail(createItemList([0, 0, 0]));

    expect(path.match(/C/g)).toHaveLength(2);
    expect(path.endsWith(`L4.5 ${getRailBottom(2)}`)).toBe(true);
  });

  it('항목마다 점점 커지는 offset을 하나씩 돌려줘요', () => {
    const { offsetList } = getRail(createItemList([0, 1, 2, 0]));

    expect(offsetList).toHaveLength(4);
    expect(offsetList[0]).toBe(0);
    expect(offsetList).toEqual(offsetList.toSorted((a, b) => a - b));
    expect(new Set(offsetList).size).toBe(4);
  });

  it('깊이 2를 넘는 항목은 깊이 2와 같은 위치에 그려요', () => {
    expect(getRail(createItemList([0, 5])).path).toBe(getRail(createItemList([0, 2])).path);
  });
});

describe('getTextIndent', () => {
  it('깊이가 깊을수록 더 들여써요', () => {
    expect(getTextIndent(1)).toBeGreaterThan(getTextIndent(0));
  });

  it('깊이 2를 넘으면 더 들여쓰지 않아요', () => {
    expect(getTextIndent(5)).toBe(getTextIndent(2));
  });
});

describe('getDotDistance', () => {
  const offsetList = [0, 40, 80];

  it('활성 범위가 없으면 0이에요', () => {
    expect(getDotDistance(null, offsetList)).toBe(0);
  });

  it('위로 움직일 때는 범위의 첫 항목 시작점에 둬요', () => {
    expect(
      getDotDistance(
        {
          first: 1,
          isMovingUp: true,
          last: 2,
        },
        offsetList,
      ),
    ).toBe(40);
  });

  it('아래로 움직일 때는 범위의 마지막 항목 끝점에 둬요', () => {
    const rowLineLength = getRailBottom(0) - getRailTop(0);

    expect(
      getDotDistance(
        {
          first: 1,
          isMovingUp: false,
          last: 2,
        },
        offsetList,
      ),
    ).toBe(80 + rowLineLength);
  });
});
