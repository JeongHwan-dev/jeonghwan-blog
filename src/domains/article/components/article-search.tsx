'use client';

import { useEffect, useRef, useState } from 'react';

import { Search } from 'lucide-react';

import { Button } from '@/shared/components';
import { cn } from '@/shared/utils';
import { ArticleSearchPanel } from './article-search-panel';

type DialogState = 'closed' | 'closing' | 'open';

function ArticleSearch() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<DialogState>('closed');

  const startClosing = () => setState((current) => (current === 'open' ? 'closing' : current));

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setState('open');
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (state === 'open') {
      dialogRef.current?.showModal();
    }

    if (state === 'closed') {
      dialogRef.current?.close();
    }
  }, [state]);

  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        aria-haspopup="dialog"
        aria-label="글 검색"
        onClick={() => setState('open')}
      >
        <Search />
      </Button>
      <dialog
        ref={dialogRef}
        aria-label="글 검색"
        className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-transparent p-0 backdrop:bg-transparent"
        onCancel={(event) => {
          event.preventDefault();
          startClosing();
        }}
        onClose={() => setState('closed')}
      >
        {state !== 'closed' && (
          <>
            <div
              className={cn(
                'bg-popover text-popover-foreground relative z-10 mx-auto mt-4 w-[calc(100%-1rem)] max-w-160 overflow-hidden rounded-xl border shadow-2xl md:mt-[max(1rem,calc(50dvh-250px))]',
                state === 'open' ? 'animate-dialog-in' : 'animate-dialog-out',
              )}
              onAnimationEnd={(event) => {
                if (state === 'closing' && event.target === event.currentTarget) {
                  setState('closed');
                }
              }}
            >
              <ArticleSearchPanel onClose={startClosing} />
            </div>
            <button
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              className={cn(
                'absolute inset-0 cursor-default bg-black/20 backdrop-blur-xs',
                state === 'open' ? 'animate-overlay-in' : 'animate-overlay-out',
              )}
              onClick={startClosing}
            />
          </>
        )}
      </dialog>
    </>
  );
}

export { ArticleSearch };
