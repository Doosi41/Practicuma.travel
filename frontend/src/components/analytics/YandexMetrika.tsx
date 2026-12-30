'use client';

import { Suspense, useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Script from 'next/script';

const YM_ID = 116158456;

declare global {
  interface Window {
    ym?: (...args: unknown[]) => void;
  }
}

function MetrikaRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstRender = useRef(true);
  const previousUrl = useRef<string | undefined>(undefined);

  useEffect(() => {
    const query = searchParams.toString();
    const url = `${window.location.origin}${pathname}${query ? `?${query}` : ''}`;

    // Первый просмотр автоматически отправляет init — не дублируем его
    if (isFirstRender.current) {
      isFirstRender.current = false;
      previousUrl.current = url;
      return;
    }

    if (previousUrl.current === url) {
      return;
    }

    if (typeof window.ym === 'function') {
      window.ym(YM_ID, 'hit', url, { referer: previousUrl.current });
    }

    previousUrl.current = url;
  }, [pathname, searchParams]);

  return null;
}

export function YandexMetrika() {
  return (
    <>
      <Script id="yandex-metrika" strategy="afterInteractive">
        {`(function(m,e,t,r,i,k,a){
            m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
            m[i].l=1*new Date();
            for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
            k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
          })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=${YM_ID}', 'ym');

          ym(${YM_ID}, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});`}
      </Script>
      <Suspense fallback={null}>
        <MetrikaRouteTracker />
      </Suspense>
    </>
  );
}