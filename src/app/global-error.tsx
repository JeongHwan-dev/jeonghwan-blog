'use client';

import { ThemeProvider } from '@/shared/providers';
import ErrorPage from './error';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './globals.css';
import './tossface.css';

interface GlobalErrorPageProps {
  retry: VoidFunction;
}

export default function GlobalErrorPage({ retry }: GlobalErrorPageProps) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <title>오류가 발생했어요</title>
        <ThemeProvider>
          <main className="container flex min-h-screen flex-col justify-center">
            <ErrorPage retry={retry} />
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
