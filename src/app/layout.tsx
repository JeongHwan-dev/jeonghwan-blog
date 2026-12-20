import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

import { ArticleSearch } from '@/domains/article/components';
import { Footer, Header, ServiceWorkerRegister } from '@/shared/components';
import { metadata, viewport } from '@/shared/constants';
import { Providers } from './providers';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './globals.css';
import './tossface.css';

import type { ReactNode } from 'react';

interface RootLayoutProps {
  children: ReactNode;
}

export { metadata, viewport };

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link href="https://cdn.jsdelivr.net" rel="preconnect" crossOrigin="anonymous" />
      </head>
      <body className="font-sans antialiased">
        <Providers>
          <Header search={<ArticleSearch />} />
          <main className="container flex min-h-[calc(100vh-var(--header-height)-var(--footer-height))] flex-col py-7 md:py-8">
            {children}
          </main>
          <Footer />
        </Providers>
        <Analytics />
        <SpeedInsights />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
