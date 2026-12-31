import type { Metadata } from 'next';

import type { ReactNode } from 'react';

import { FloatingAIAssistant } from '@/components/ai/FloatingAIAssistant';
import { YandexMetrika } from '@/components/analytics/YandexMetrika';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { ScrollNavigation } from '@/components/layout/ScrollNavigation';
import { SitePreferencesProvider } from '@/components/preferences/SitePreferencesProvider';
import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';



const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://travel.practicuma.online';
const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Practicuma Travel';

const title = `${siteName}: туры по Кыргызстану с ценами и датами`;
const description = 'Платформа туризма Кыргызстана: контент, туры, карта и бронирование в одном интерфейсе.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: {
    title,
    description,
    url: '/',
    siteName,
    type: 'website',
    images: ['/og-image.svg']
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="bg-background font-body text-slate-700 antialiased transition-colors duration-300 dark:bg-slate-950 dark:text-slate-200">
        <SitePreferencesProvider>
          <AuthProvider>
            <Navbar />
            <ScrollNavigation />
            <div className="min-h-screen pt-20">{children}</div>
            <Footer />
            <FloatingAIAssistant />
          </AuthProvider>
        </SitePreferencesProvider>

        <YandexMetrika />
<noscript
  dangerouslySetInnerHTML={{
    __html:
      '<div><img src="https://mc.yandex.ru/watch/116158456" style="position:absolute; left:-9999px;" alt="" /></div>'
  }}
/>
      </body>
    </html>
  );
}
