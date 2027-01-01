'use client';

import { useSitePreferences } from '@/components/preferences/SitePreferencesProvider';
import { TourCard } from '@/components/tours/TourCard';
import type { Tour } from '@/lib/types';

interface TourGridProps {
  tours: Tour[];
}

export function TourGrid({ tours }: TourGridProps) {
  const { t } = useSitePreferences();

  return (
    <div className="grid auto-rows-fr grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
      {tours.map((tour) => (
        <TourCard key={tour.id} tour={tour} />
      ))}
    </div>
  );
}
