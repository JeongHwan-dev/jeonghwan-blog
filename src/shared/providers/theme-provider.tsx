'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

import type { ComponentProps } from 'react';

type ThemeProviderProps = ComponentProps<typeof NextThemesProvider>;

function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      disableTransitionOnChange
      enableSystem
      scriptProps={
        // react-doctor-disable-next-line react-doctor/no-hydration-branch-on-browser-global
        typeof window === 'undefined'
          ? undefined
          : {
              type: 'application/json',
            }
      }
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}

export { ThemeProvider };
