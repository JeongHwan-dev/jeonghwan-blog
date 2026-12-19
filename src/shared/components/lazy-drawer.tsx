'use client';

import dynamic from 'next/dynamic';
import { type ReactNode, useState } from 'react';

import { useControlledState, useRefEffect } from 'react-simplikit';

import { requestIdle } from '@/shared/utils';

const DrawerSheet = dynamic(() => import('./drawer').then((module) => module.DrawerSheet), {
  ssr: false,
});

const preloadDrawerSheet = () => void import('./drawer');

interface LazyDrawerProps {
  autoFocus?: boolean;
  children: ReactNode;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: ReactNode;
  titleClassName?: string;
  trigger: ReactNode;
  triggerClassName?: string;
  triggerLabel: string;
}

function LazyDrawer({
  autoFocus,
  children,
  onOpenChange,
  open: controlledOpen,
  title,
  titleClassName,
  trigger,
  triggerClassName,
  triggerLabel,
}: LazyDrawerProps) {
  const [open, setOpen] = useControlledState({
    defaultValue: false,
    onChange: onOpenChange,
    value: controlledOpen,
  });
  const [hasOpened, setHasOpened] = useState(false);

  if (open && !hasOpened) {
    setHasOpened(true);
  }

  const triggerRef = useRefEffect<HTMLButtonElement>((element) => {
    if (element.getClientRects().length > 0) {
      return requestIdle(preloadDrawerSheet);
    }
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={triggerLabel}
        className={triggerClassName}
        onClick={() => setOpen(true)}
        onFocus={preloadDrawerSheet}
        onPointerEnter={preloadDrawerSheet}
      >
        {trigger}
      </button>
      {hasOpened && (
        <DrawerSheet
          autoFocus={autoFocus}
          open={open}
          title={title}
          titleClassName={titleClassName}
          onOpenChange={setOpen}
        >
          {children}
        </DrawerSheet>
      )}
    </>
  );
}

export { LazyDrawer };
