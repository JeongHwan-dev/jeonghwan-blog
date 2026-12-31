import { range } from 'es-toolkit';

import { ArticleCardSkeleton } from './article-card-skeleton';

function ArticleListSkeleton() {
  return (
    <ul className="divide-y">
      {range(7).map((index) => (
        <li key={index}>
          <ArticleCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

export { ArticleListSkeleton };
