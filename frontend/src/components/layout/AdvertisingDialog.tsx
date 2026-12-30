'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Megaphone, X } from 'lucide-react';

import { useSitePreferences } from '@/components/preferences/SitePreferencesProvider';
import { buttonStyles } from '@/components/ui/Button';

export function AdvertisingDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { t } = useSitePreferences();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="advertising-dialog-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-[2rem] border border-slate-200 bg-white p-0 text-dark shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
    >
      <div className="relative bg-gradient-to-br from-primary/10 to-transparent p-7 sm:p-9">
        <form method="dialog" className="absolute right-4 top-4">
          <button
            type="submit"
            aria-label={t('tours.adClose')}
            className="grid h-10 w-10 place-items-center rounded-full text-slate-600 hover:bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary dark:text-slate-300 dark:hover:bg-white/10"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </form>

        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary dark:text-mint">
          <Megaphone aria-hidden="true" className="h-7 w-7" />
        </div>
        <h2 id="advertising-dialog-title" className="mt-5 max-w-[18rem] font-heading text-3xl font-extrabold">
          {t('tours.adTitle')}
        </h2>
        <Link
          href="/partners"
          onClick={() => dialogRef.current?.close()}
          className={buttonStyles({ variant: 'primary', size: 'lg', className: 'mt-6 h-auto min-h-12 py-3 text-center' })}
        >
          {t('tours.adContact')}
          <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </Link>
      </div>
    </dialog>
  );
}
