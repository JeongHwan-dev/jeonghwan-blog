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

function getRailTop(index: number) {
  return index * ROW_HEIGHT + ROW_PADDING;
}

function getRailBottom(index: number) {
  return (index + 1) * ROW_HEIGHT - ROW_PADDING;
}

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
