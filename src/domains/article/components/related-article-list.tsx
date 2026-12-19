import Link from 'next/link';

import type { Article } from '@/domains/article/services';
import { ArticleCard } from './article-card';

interface RelatedArticleListProps {
  articleList: Article[];
}

function RelatedArticleList({ articleList }: RelatedArticleListProps) {
  if (articleList.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-article-list-title" className="mt-16">
      <h2 id="related-article-list-title" className="text-xl font-bold tracking-tight">
        함께 읽으면 좋은 글
      </h2>
      <ul className="divide-y">
        {articleList.map(({ date, description, id, slug, tagList, thumbnailImageUrl, title }) => (
          <li key={id}>
            <Link
              href={`/articles/${slug}`}
              aria-label={`${title} 글 읽기`}
              className="ease-out-quint block transition-transform duration-200 motion-safe:active:scale-98"
            >
              <ArticleCard
                title={title}
                date={date}
                description={description}
                tagList={tagList}
                thumbnailImageUrl={thumbnailImageUrl}
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export { RelatedArticleList };
