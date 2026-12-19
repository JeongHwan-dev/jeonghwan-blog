'use client';

import { useEffect, useState } from 'react';

import { Search } from 'lucide-react';

import { buttonVariants, LazyDrawer } from '@/shared/components';
import { ArticleSearchPanel } from './article-search-panel';

function ArticleSearch() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <LazyDrawer
      autoFocus
      open={open}
      title="글 검색"
      titleClassName="sr-only"
      trigger={<Search />}
      triggerClassName={buttonVariants({
        size: 'icon',
        variant: 'ghost',
      })}
      triggerLabel="글 검색"
      onOpenChange={setOpen}
    >
      <ArticleSearchPanel />
    </LazyDrawer>
  );
}

export { ArticleSearch };
