import { prerender } from 'react-dom/static';

import { TanstackQueryProvider } from '@/shared/providers';

import type { ReactNode } from 'react';

export const renderServer = async (element: ReactNode) => {
  const { prelude } = await prerender(<TanstackQueryProvider>{element}</TanstackQueryProvider>);
  const html = await new Response(prelude).text();

  document.body.innerHTML = html;

  for (const segment of document.querySelectorAll('div[hidden][id^="S:"]')) {
    document.getElementById(segment.id.replace('S:', 'B:'))?.replaceWith(...segment.childNodes);
    segment.remove();
  }

  return html;
};
