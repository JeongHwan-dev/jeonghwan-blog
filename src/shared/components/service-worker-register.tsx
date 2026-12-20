'use client';

import { useEffect } from 'react';

async function registerServiceWorker() {
  await navigator.serviceWorker.register('/sw.js', {
    scope: '/',
    updateViaCache: 'none',
  });

  const { active } = await navigator.serviceWorker.ready;

  const staticUrlList = performance
    .getEntriesByType('resource')
    .map(({ name }) => name)
    .filter((url) => new URL(url).pathname.startsWith('/_next/static/'));

  active?.postMessage(
    {
      type: 'CACHE_STATIC',
      urlList: staticUrlList,
    },
    [],
  );
}

function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) {
      return;
    }

    registerServiceWorker().catch(() => {});
  }, []);

  return null;
}

export { ServiceWorkerRegister };
