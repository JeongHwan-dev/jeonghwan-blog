import { range, sum, sumBy, windowed } from 'es-toolkit';

import type { ActiveRange, TableOfContentsItem } from './use-table-of-contents';

interface Point {
  x: number;
  y: number;
}

type Curve = [Point, Point, Point, Point];

const MAX_RAIL_DEPTH = 2;
const RAIL_BASE_X = 4.5;
const RAIL_DEPTH_INDENT = 8;
const RAIL_CURVE_HANDLE = 4;
const RAIL_CURVE_SAMPLE_COUNT = 24;
const RAIL_WIDTH = RAIL_BASE_X * 2 + MAX_RAIL_DEPTH * RAIL_DEPTH_INDENT;
const TEXT_BASE_INDENT = 18;
const TEXT_DEPTH_INDENT = 12;
const ROW_HEIGHT = 32;
const ROW_PADDING = 6;
const ROW_LINE_LENGTH = ROW_HEIGHT - ROW_PADDING * 2;
const ROW_GAP = ROW_PADDING * 2;

function getRailX(depth: number) {
  return RAIL_BASE_X + Math.min(depth, MAX_RAIL_DEPTH) * RAIL_DEPTH_INDENT;
}

/**
 * 항목 행에서 레일 선이 시작하는 세로 위치를 계산합니다
 * @param index 항목의 0부터 시작하는 순서
 * @returns 레일 상단 기준 세로 위치 (px), 행 위 여백을 더한 값
 */
function getRailTop(index: number) {
  return index * ROW_HEIGHT + ROW_PADDING;
}

/**
 * 항목 행에서 레일 선이 끝나는 세로 위치를 계산합니다
 * @param index 항목의 0부터 시작하는 순서
 * @returns 레일 상단 기준 세로 위치 (px), 행 아래 여백을 뺀 값
 */
function getRailBottom(index: number) {
  return (index + 1) * ROW_HEIGHT - ROW_PADDING;
}

/**
 * 목차 항목 텍스트의 왼쪽 들여쓰기를 계산합니다
 * @param depth 항목의 중첩 깊이 (최대 2까지만 반영)
 * @returns 들여쓰기 (px)
 */
function getTextIndent(depth: number) {
  return TEXT_BASE_INDENT + Math.min(depth, MAX_RAIL_DEPTH) * TEXT_DEPTH_INDENT;
}

function getCurve(fromX: number, toX: number, startY: number): Curve {
  return [
    {
      x: fromX,
      y: startY,
    },
    {
      x: fromX,
      y: startY + ROW_GAP - RAIL_CURVE_HANDLE,
    },
    {
      x: toX,
      y: startY + RAIL_CURVE_HANDLE,
    },
    {
      x: toX,
      y: startY + ROW_GAP,
    },
  ];
}

function getCurvePoint(curve: Curve, t: number): Point {
  const u = 1 - t;
  const weightList = [u ** 3, 3 * u ** 2 * t, 3 * u * t ** 2, t ** 3];

  return {
    x: sumBy(curve, ({ x }, index) => x * weightList[index]),
    y: sumBy(curve, ({ y }, index) => y * weightList[index]),
  };
}

function getCurveLength(curve: Curve) {
  const pointList = range(RAIL_CURVE_SAMPLE_COUNT + 1).map((step) =>
    getCurvePoint(curve, step / RAIL_CURVE_SAMPLE_COUNT),
  );

  return sumBy(windowed(pointList, 2), ([from, to]) => Math.hypot(to.x - from.x, to.y - from.y));
}

function getCurveCommand([, startHandle, endHandle, end]: Curve) {
  return `C${startHandle.x} ${startHandle.y} ${endHandle.x} ${endHandle.y} ${end.x} ${end.y}`;
}

/**
 * 목차 항목의 깊이에 맞춰 레일의 SVG 경로와 크기를 계산합니다
 * @param itemList 평탄화된 목차 항목 목록
 * @returns 레일 정보. height는 전체 높이(px), offsetList는 항목별 경로 시작 거리(px), path는 SVG path의 d 값, width는 레일 너비(px)
 */
function getRail(itemList: TableOfContentsItem[]) {
  const xList = itemList.map(({ depth }) => getRailX(depth));

  const curveList = windowed(xList, 2).map(([fromX, toX], index) =>
    getCurve(fromX, toX, getRailBottom(index)),
  );

  const curveLengthList = curveList.map(getCurveLength);

  const path = xList
    .map((x, index) => {
      const start =
        index === 0 ? `M${x} ${getRailTop(index)}` : getCurveCommand(curveList[index - 1]);

      return `${start}L${x} ${getRailBottom(index)}`;
    })
    .join('');

  const offsetList = xList.map(
    (_, index) => index * ROW_LINE_LENGTH + sum(curveLengthList.slice(0, index)),
  );

  return {
    height: itemList.length * ROW_HEIGHT,
    offsetList,
    path,
    width: RAIL_WIDTH,
  };
}

/**
 * 활성 점이 레일 경로를 따라 놓일 거리를 계산합니다
 * @param activeRange 현재 화면에 보이는 목차 범위, 없으면 null
 * @param offsetList getRail이 계산한 항목별 경로 시작 거리 목록 (px)
 * @returns 경로 시작점부터의 거리 (px). 위로 스크롤 중이면 첫 항목의 시작, 아니면 마지막 항목의 끝이며, activeRange가 null이면 0
 */
function getDotDistance(activeRange: ActiveRange | null, offsetList: number[]) {
  if (activeRange === null) {
    return 0;
  }

  if (activeRange.isMovingUp) {
    return offsetList[activeRange.first];
  }

  return offsetList[activeRange.last] + ROW_LINE_LENGTH;
}

export { getDotDistance, getRail, getRailBottom, getRailTop, getTextIndent, ROW_HEIGHT };
