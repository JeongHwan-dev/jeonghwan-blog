'use client';

import dynamic from 'next/dynamic';
import { type ReactNode, useState } from 'react';

const DrawerSheet = dynamic(() => import('./drawer').then((module) => module.DrawerSheet), {
  ssr: false,
});

const preloadDrawerSheet = () => void import('./drawer');

interface LazyDrawerProps {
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
  children,
  onOpenChange,
  open: controlledOpen,
  title,
  titleClassName,
  trigger,
  triggerClassName,
  triggerLabel,
}: LazyDrawerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const open = controlledOpen ?? uncontrolledOpen;

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setHasOpened(true);
    }

    setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={triggerLabel}
        className={triggerClassName}
        onClick={() => handleOpenChange(true)}
        onFocus={preloadDrawerSheet}
        onPointerEnter={preloadDrawerSheet}
      >
        {trigger}
      </button>
      {hasOpened && (
        <DrawerSheet
          open={open}
          title={title}
          titleClassName={titleClassName}
          onOpenChange={handleOpenChange}
        >
          {children}
        </DrawerSheet>
      )}
    </>
  );
}

export { LazyDrawer };
