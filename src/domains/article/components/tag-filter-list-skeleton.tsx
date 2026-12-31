import { cn } from 'cn';

import { Skeleton } from '@/shared/components';
import { TAG_FILTER_RAIL_CLASS_NAME } from './tag-filter-rail';

const CHIP_WIDTH_LIST = [
  'w-18',
  'w-26',
  'w-15',
  'w-31',
  'w-31',
  'w-29',
  'w-18',
  'w-27',
  'w-34',
  'w-18',
];

function TagFilterListSkeleton() {
  return (
    <ul className={cn(TAG_FILTER_RAIL_CLASS_NAME, 'overflow-hidden')}>
      {Array.from(CHIP_WIDTH_LIST, (width, index) => (
        // react-doctor-disable-next-line react-doctor/no-array-index-as-key
        <li key={index} className="shrink-0">
          <Skeleton className={cn('h-9 rounded-full', width)} />
        </li>
      ))}
    </ul>
  );
}

export { TagFilterListSkeleton };
