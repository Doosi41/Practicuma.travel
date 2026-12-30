import Image from 'next/image';
import Link from 'next/link';

import { Flame, MapPin, Users } from 'lucide-react';

import { useSitePreferences } from '@/components/preferences/SitePreferencesProvider';
import { StarRating } from '@/components/shared/StarRating';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import type { Tour } from '@/lib/types';
import { cn } from '@/lib/utils';
import { difficultyLabelsByLocale, formatCurrencyByLocale, tourCategoryLabelsByLocale } from '@/lib/i18n';

interface TourCardProps {
  tour: Tour;
  compact?: boolean;
}

const categoryVariant: Record<Tour['category'], 'primary' | 'accent' | 'success' | 'danger' | 'dark'> = {
  burning: 'danger',
  weekend: 'accent',
  kyrgyzstan: 'primary',
  trekking: 'dark',
  cultural: 'success',
  international: 'accent'
};

export function TourCard({ tour, compact = false }: TourCardProps) {
  const { locale, t } = useSitePreferences();

  return (
<<<<<<< HEAD
    <article className="group relative min-w-0 hover:z-10 focus-within:z-10">
      <div className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-card transition-shadow duration-300 group-hover:shadow-cardHover group-focus-within:shadow-cardHover motion-safe:transform-gpu motion-safe:transition-[transform,box-shadow] motion-safe:duration-500 motion-safe:ease-in-out motion-safe:group-hover:scale-[1.025] dark:border-slate-800 dark:bg-slate-900">
        <div className="relative isolate h-60 shrink-0 overflow-hidden">
          <Image
            src={tour.images[0]}
            alt={tour.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <Badge variant={categoryVariant[tour.category]}>{tourCategoryLabelsByLocale[locale][tour.category]}</Badge>
            {tour.isHot ? (
              <Badge variant="danger" className="gap-1">
                <Flame className="h-3 w-3" />
                {t('tours.hot')}
              </Badge>
            ) : null}
          </div>
          <Badge variant="dark" className="absolute right-4 top-4 bg-white/90 text-dark">
            {tour.duration}
          </Badge>
        </div>
        <div className="flex flex-1 flex-col gap-5 p-6">
          <div className="space-y-3">
            <h3 className={cn('line-clamp-2 min-h-[2.5em] break-words text-xl font-bold leading-tight dark:text-white', compact && 'text-lg')}>{tour.title}</h3>
            <p className={cn('text-sm leading-6 text-slate-600 dark:text-slate-300', compact ? 'line-clamp-3 min-h-[4.5rem]' : 'line-clamp-2 min-h-12')}>
              {tour.shortDescription}
            </p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{tour.location}</span>
              </div>
              <StarRating value={tour.rating} reviewCount={tour.reviewCount} />
            </div>
            {!compact ? (
              <Badge variant="neutral" className="hidden sm:inline-flex">
                {difficultyLabelsByLocale[locale][tour.difficulty]}
              </Badge>
            ) : null}
          </div>
          <div className="mt-auto space-y-5">
            <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
                  {
                    tour.guide?.photo?.trim() ? (
                      <Image src={tour.guide.photo} alt={tour.guide.name} fill className="object-cover" sizes="44px" />
                    ) :
                      (
                        <span className="flex h-full w-full items-center justify-center bg-slate-200 font-bold text-slate-700">
                          {(tour.guide?.name?.trim()?.[0] || '?').toUpperCase()}
                        </span>
                      )
                  }
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{tour.guide.name}</p>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Users className="h-3.5 w-3.5" />
                    {t('tours.group')} {tour.groupSize.min}-{tour.groupSize.max}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{t('tours.priceLabel')}</p>
                <p className="font-heading text-2xl font-extrabold text-dark">{formatCurrencyByLocale(tour.price, tour.currency, locale)}</p>
                <p className="text-xs text-slate-500">{t('tours.perPerson')}</p>
              </div>
            </div>
            <Link href={`/tours/${tour.slug}`} className={buttonStyles({ variant: 'primary', size: 'md', fullWidth: true })}>
              {t('tours.details')}
            </Link>
          </div>
        </div>
=======
    <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-cardHover dark:border-slate-800 dark:bg-slate-900">
      <div className="relative aspect-[4/5] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Image
          src={tour.images[0]}
          alt=""
          fill
          aria-hidden
          className="scale-110 object-cover blur-xl"
          sizes="(max-width: 1024px) 100vw, 33vw"
        />
        <Image
          src={tour.images[0]}
          alt={tour.title}
          fill
          className="object-contain"
          sizes="(max-width: 1024px) 100vw, 33vw"
        />
      </div>
      <div className="flex flex-1 flex-col gap-5 p-6">
        <div className="flex flex-wrap gap-2">
          <Badge variant={categoryVariant[tour.category]}>{tourCategoryLabelsByLocale[locale][tour.category]}</Badge>
          {tour.isHot ? (
            <Badge variant="danger" className="gap-1">
              <Flame className="h-3 w-3" />
              {t('tours.hot')}
            </Badge>
          ) : null}
          <Badge variant="neutral">{tour.duration}</Badge>
          {!compact ? <Badge variant="neutral">{difficultyLabelsByLocale[locale][tour.difficulty]}</Badge> : null}
        </div>
        <div className="space-y-3">
          <h3 className={cn('text-xl font-bold leading-tight dark:text-white', compact && 'text-lg')}>{tour.title}</h3>
          <p className={cn('line-clamp-2 text-sm leading-6 text-slate-600', compact && 'line-clamp-3')}>
            {tour.shortDescription}
          </p>
        </div>
        <div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              <span className="line-clamp-2">{tour.location}</span>
            </div>
            <StarRating value={tour.rating} reviewCount={tour.reviewCount} />
          </div>
        </div>
        <div className="mt-auto space-y-4 border-t border-slate-100 pt-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
              {
                tour.guide?.photo?.trim() ? (
                  <Image src={tour.guide.photo} alt={tour.guide.name} fill className="object-cover" sizes="44px" />
                ) :
                  (
                    <span className="flex h-full w-full items-center justify-center bg-slate-200 font-bold text-slate-700">
                      {(tour.guide?.name?.trim()?.[0] || '?').toUpperCase()}
                    </span>
                  )
              }
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{tour.guide.name}</p>
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5" />
                {t('tours.group')} {tour.groupSize.min}-{tour.groupSize.max}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{t('tours.priceLabel')}</p>
            <p className="whitespace-nowrap font-heading text-2xl font-extrabold text-dark">
              {formatCurrencyByLocale(tour.price, tour.currency, locale)}
              {tour.price ? (
                <span className="ml-1 text-xs font-normal text-slate-500">{t('tours.perPerson')}</span>
              ) : null}
            </p>
          </div>
        </div>
        <div>
          <Link href={`/tours/detail/?slug=${encodeURIComponent(tour.slug)}`} className={buttonStyles({ variant: 'primary', size: 'md', fullWidth: true })}>
            {t('tours.details')}
          </Link>
        </div>
>>>>>>> team/main
      </div>
    </article>
  );
}
