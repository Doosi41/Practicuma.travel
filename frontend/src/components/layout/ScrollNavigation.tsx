'use client';

import { useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

import { useSitePreferences } from '@/components/preferences/SitePreferencesProvider';

export function ScrollNavigation() {
  const { t } = useSitePreferences();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();

  useMotionValueEvent(scrollY, 'change', (position) => {
    setShowBackToTop(position > window.innerHeight * 0.75);
  });

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-accent via-primary to-mint"
        style={{ scaleX: scrollYProgress }}
      />
      {showBackToTop ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30">
          <div className="container-shell">
            <button
              type="button"
              aria-label={t('controls.backToTop')}
              title={t('controls.backToTop')}
              onClick={() => window.scrollTo({ top: 0 })}
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-primary shadow-card transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary dark:border-slate-700 dark:bg-slate-900 dark:text-mint dark:hover:bg-slate-800"
            >
              <ArrowUp aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
