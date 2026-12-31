'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useRef, useState } from 'react';

import { useQuery } from '@tanstack/react-query';
import { escapeRegExp } from 'es-toolkit';
import { Search } from 'lucide-react';

import { Button } from '@/shared/components';

import type { KeyboardEvent } from 'react';
import type { Article, GetPublishedArticleListResponse } from '@/domains/article/services';

interface ArticleSearchPanelProps {
  onClose: () => void;
}

interface HighlightedTextProps {
  keyword: string;
  text: string;
}

const fetchArticleSearchList = async (): Promise<Article[]> => {
  const response = await fetch('/api/articles?pageSize=1000');

  if (!response.ok) {
    throw new Error('Failed to fetch article list');
  }

  const { articleList }: GetPublishedArticleListResponse = await response.json();

  return articleList;
};

const matchesKeyword = ({ description = '', tagList = [], title }: Article, keyword: string) => {
  const lowerKeyword = keyword.toLowerCase();

  return [title, description, ...tagList].some((text) => text.toLowerCase().includes(lowerKeyword));
};

function HighlightedText({ keyword, text }: HighlightedTextProps) {
  return text.split(new RegExp(`(${escapeRegExp(keyword)})`, 'gi')).map((part, index) =>
    index % 2 === 1 ? (
      // oxlint-disable-next-line react/no-array-index-key -- split 결과라 순서가 바뀌지 않아요.
      <mark key={index} className="text-link bg-transparent underline underline-offset-2">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function ArticleSearchPanel({ onClose }: ArticleSearchPanelProps) {
  const router = useRouter();
  const resultIdPrefix = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [keyword, setKeyword] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const {
    data: articleList = [],
    isError,
    isPending,
    refetch,
  } = useQuery({
    queryFn: fetchArticleSearchList,
    queryKey: ['GET_ARTICLE_SEARCH_LIST'],
  });

  const trimmedKeyword = keyword.trim();

  const resultList =
    trimmedKeyword === ''
      ? []
      : articleList.filter((article) => matchesKeyword(article, trimmedKeyword));

  const getResultId = (index: number) => `${resultIdPrefix}-${index}`;

  const moveActiveIndex = (nextIndex: number) => {
    setActiveIndex(nextIndex);

    document.getElementById(getResultId(nextIndex))?.scrollIntoView({
      block: 'nearest',
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || resultList.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveActiveIndex(Math.min(activeIndex + 1, resultList.length - 1));
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveActiveIndex(Math.max(activeIndex - 1, 0));
    }

    const activeArticle = resultList[activeIndex];

    if (event.key === 'Enter' && activeArticle !== undefined) {
      event.preventDefault();
      router.push(`/articles/${activeArticle.slug}`);
      onClose();
    }
  };

  const renderResult = () => {
    if (isPending) {
      return <p className="text-muted-foreground py-6 text-center">글 목록을 불러오고 있어요</p>;
    }

    if (isError) {
      return (
        <div className="flex flex-col items-center gap-3 py-6">
          <p role="alert" className="text-muted-foreground">
            글 목록을 불러오지 못했어요
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              inputRef.current?.focus();
              void refetch();
            }}
          >
            다시 시도
          </Button>
        </div>
      );
    }

    if (resultList.length === 0) {
      return (
        <p className="text-muted-foreground py-6 text-center">{`'${trimmedKeyword}'에 맞는 글이 없어요`}</p>
      );
    }

    return (
      <ul aria-label="검색 결과">
        {resultList.map(({ description, id, slug, tagList = [], title }, index) => (
          <li key={id}>
            <Link
              href={`/articles/${slug}`}
              id={getResultId(index)}
              data-active={index === activeIndex}
              className="data-[active=true]:bg-accent data-[active=true]:text-accent-foreground flex flex-col gap-0.5 rounded-lg px-2.5 py-2"
              onClick={onClose}
              onPointerMove={() => setActiveIndex(index)}
            >
              {tagList.length > 0 && (
                <span className="text-muted-foreground text-xs">
                  <HighlightedText keyword={trimmedKeyword} text={tagList.join(' · ')} />
                </span>
              )}
              <span className="font-medium break-keep">
                <HighlightedText keyword={trimmedKeyword} text={title} />
              </span>
              {description && (
                <span className="text-muted-foreground line-clamp-2">
                  <HighlightedText keyword={trimmedKeyword} text={description} />
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <>
      <div className="flex items-center gap-2 p-3">
        <Search aria-hidden="true" className="text-muted-foreground size-5 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={keyword}
          aria-label="검색어"
          autoComplete="off"
          enterKeyHint="go"
          inputMode="search"
          placeholder="제목, 설명, 태그로 검색"
          spellCheck={false}
          className="placeholder:text-muted-foreground w-0 flex-1 bg-transparent text-lg outline-none"
          onChange={(event) => {
            setKeyword(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          aria-label="검색 닫기"
          className="text-muted-foreground hover:bg-accent focus-visible:ring-ring/50 cursor-pointer rounded-md border px-1.5 py-1 font-mono text-xs outline-none focus-visible:ring-[3px]"
          onClick={onClose}
        >
          ESC
        </button>
      </div>
      {trimmedKeyword !== '' && (
        <div className="max-h-[45dvh] overflow-y-auto border-t p-1 text-sm md:max-h-[min(460px,60dvh)]">
          {renderResult()}
        </div>
      )}
    </>
  );
}

export { ArticleSearchPanel };
