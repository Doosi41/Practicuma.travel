'use client';

import Link from 'next/link';
import { Megaphone } from 'lucide-react';

import { useSitePreferences } from '@/components/preferences/SitePreferencesProvider';
import { buttonStyles } from '@/components/ui/Button';
import { TourCard } from '@/components/tours/TourCard';
import type { Tour } from '@/lib/types';

interface TourGridProps {
  tours: Tour[];
}

export function TourGrid({ tours }: TourGridProps) {
  const { t } = useSitePreferences();

  return (
<<<<<<< HEAD
    <div className="grid auto-rows-fr grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
=======
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
>>>>>>> team/main
      {tours.map((tour) => (
        <TourCard key={tour.id} tour={tour} />
      ))}
      <aside className="flex flex-col items-start justify-center gap-5 rounded-[2rem] border border-dashed border-primary/30 bg-primary/5 p-6 dark:bg-primary/10">
        <Megaphone aria-hidden="true" className="h-7 w-7 text-primary" />
        <h3 className="font-heading text-2xl font-bold text-dark dark:text-white">{t('tours.adTitle')}</h3>
        <Link href="/partners" className={buttonStyles({ variant: 'dark', size: 'sm' })}>
          {t('tours.adContact')}
        </Link>
      </aside>
    </div>
  );
}
