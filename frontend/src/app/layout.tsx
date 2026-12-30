import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';

import { FloatingAIAssistant } from '@/components/ai/FloatingAIAssistant';
import { YandexMetrika } from '@/components/analytics/YandexMetrika';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { AdvertisingDialog } from '@/components/layout/AdvertisingDialog';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { ScrollNavigation } from '@/components/layout/ScrollNavigation';
import { SitePreferencesProvider } from '@/components/preferences/SitePreferencesProvider';

import './globals.css';

const headingFont = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-heading',
  weight: ['400', '500', '600', '700', '800']
});

const bodyFont = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-body',
  weight: ['400', '500', '600']
});

export const metadata: Metadata = {
  title: 'Practicuma Travel',
  description: 'Платформа туризма Кыргызстана: контент, туры, карта и бронирование в одном интерфейсе.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={`${headingFont.variable} ${bodyFont.variable} bg-background font-body text-slate-700 antialiased transition-colors duration-300 dark:bg-slate-950 dark:text-slate-200`}>
        <SitePreferencesProvider>
          <AuthProvider>
            <Navbar />
            <ScrollNavigation />
            <div className="min-h-screen pt-20">{children}</div>
            <Footer />
            <FloatingAIAssistant />
            <AdvertisingDialog />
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