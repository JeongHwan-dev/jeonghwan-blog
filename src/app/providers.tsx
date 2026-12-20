'use client';

import { TanstackQueryProvider, ThemeProvider } from '@/shared/providers';

import type { PropsWithChildren } from 'react';

type ProvidersProps = PropsWithChildren;

function Providers({ children }: ProvidersProps) {
  return (
    <TanstackQueryProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </TanstackQueryProvider>
  );
}

export { Providers };
