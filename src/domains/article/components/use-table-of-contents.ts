import { useEffect, useState } from 'react';

import { takeWhile } from 'es-toolkit';

import type { Toc } from '@stefanprobst/rehype-extract-toc';

interface TableOfContentsItem {
  depth: number;
  id: string;
  value: string;
}

interface ActiveRange {
  first: number;
  isMovingUp: boolean;
  last: number;
}

type HeadingPosition = 'above' | 'below' | 'missing' | 'visible';

function flattenToc(toc: Toc, depth = 0): TableOfContentsItem[] {
  return toc.flatMap(({ children = [], id, value }) => [
    ...(id === undefined
      ? []
      : [
          {
            depth,
            id,
            value,
          },
        ]),
    ...flattenToc(children, depth + 1),
  ]);
}

/**
 * 항목 인덱스가 활성 범위에 속하는지 확인합니다
 * @param index 확인할 항목의 인덱스
 * @param range 활성 범위, 없으면 null
 * @returns first와 last를 포함한 범위 안이면 true, range가 null이면 false
 */
function isInRange(index: number, range: ActiveRange | null) {
  return range !== null && index >= range.first && index <= range.last;
}

function getHeadingPosition(id: string): HeadingPosition {
  const heading = document.getElementById(id);

  if (heading === null) {
    return 'missing';
  }

  const rect = heading.getBoundingClientRect();

  if (rect.bottom > window.innerHeight) {
    return 'below';
  }

  if (rect.top < Number.parseFloat(getComputedStyle(heading).scrollMarginTop)) {
    return 'above';
  }

  return 'visible';
}

function getVisibleRange(itemList: TableOfContentsItem[]) {
  const positionList = takeWhile(
    itemList.map(({ id }) => getHeadingPosition(id)),
    (position) => position !== 'below',
  );

  const first = positionList.indexOf('visible');

  if (first !== -1) {
    return {
      first,
      last: positionList.lastIndexOf('visible'),
    };
  }

  const lastAbove = positionList.lastIndexOf('above');

  return lastAbove === -1
    ? null
    : {
        first: lastAbove,
        last: lastAbove,
      };
}

/**
 * 목차를 평탄화하고 스크롤·리사이즈에 따라 화면에 보이는 목차 범위를 추적합니다
 * @param toc rehype-extract-toc가 만든 중첩 목차
 * @returns itemList는 깊이가 붙은 평탄화 목차(id 없는 항목 제외), activeRange는 보이는 항목의 인덱스 범위(보이는 제목이 없고 지나간 제목도 없으면 null)
 */
function useTableOfContents(toc: Toc) {
  const itemList = flattenToc(toc);
  const [activeRange, setActiveRange] = useState<ActiveRange | null>(null);

  useEffect(() => {
    let frame = 0;

    const updateActiveRange = () => {
      frame = 0;

      const visibleRange = getVisibleRange(itemList);

      if (visibleRange === null) {
        setActiveRange(null);

        return;
      }

      setActiveRange((previous) => {
        if (previous?.first === visibleRange.first && previous.last === visibleRange.last) {
          return previous;
        }

        return {
          ...visibleRange,
          isMovingUp:
            previous !== null &&
            (previous.first > visibleRange.first || previous.last > visibleRange.last),
        };
      });
    };

    const handleScroll = () => {
      if (frame === 0) {
        frame = requestAnimationFrame(updateActiveRange);
      }
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    window.addEventListener('resize', handleScroll);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [itemList]);

  return {
    activeRange,
    itemList,
  };
}

export { isInRange, useTableOfContents };
export type { ActiveRange, TableOfContentsItem };
