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
