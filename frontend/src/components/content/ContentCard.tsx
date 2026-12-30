import Image from 'next/image';
import Link from 'next/link';

import { ExternalLink, Play, Sparkles } from 'lucide-react';

import { useSitePreferences } from '@/components/preferences/SitePreferencesProvider';
import { Badge } from '@/components/ui/Badge';
import { formatCompactNumberByLocale, formatReadableDateByLocale } from '@/lib/i18n';
import type { ContentItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ContentCardProps {
  item: ContentItem;
  linkedTourHref?: string;
}

const typeMeta = {
  video: {
    badge: 'VIDEO',
    variant: 'danger' as const
  },
  blog: {
    badge: 'BLOG',
    variant: 'primary' as const
  },
  'ai-route': {
    badge: 'AI',
    variant: 'accent' as const
  }
};

export function ContentCard({ item, linkedTourHref }: ContentCardProps) {
  const { locale, t } = useSitePreferences();
  const meta = typeMeta[item.type];

  return (
    <article className="group relative hover:z-10 focus-within:z-10">
      <div className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-card transform-gpu transition-shadow duration-300 group-hover:shadow-cardHover group-focus-within:shadow-cardHover motion-safe:transition-[transform,box-shadow] motion-safe:duration-500 motion-safe:ease-in-out motion-safe:group-hover:scale-[1.025] dark:border-slate-800 dark:bg-slate-900">
        <div className="relative isolate h-60 shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800">
          <Image
            src={item.thumbnail}
            alt={item.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 33vw"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
          {item.type === 'video' && item.externalUrl ? (
            <a
              href={item.externalUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${t('contentPage.youtube')} ${item.title}`}
              className="absolute inset-0 z-10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            />
          ) : null}
          <Badge variant={meta.variant} className="pointer-events-none absolute left-4 top-4">
            {meta.badge}
          </Badge>
          {item.type === 'video' ? (
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-primary shadow-xl">
                <Play className="h-5 w-5 fill-current" />
              </span>
            </span>
          ) : item.type === 'ai-route' ? (
            <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 rounded-full bg-white/85 p-2 text-accent shadow-soft">
              <Sparkles className="h-4 w-4" />
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-4 p-6">
          <div className="space-y-3">
            <h3 className="text-xl font-bold leading-tight dark:text-white">{item.title}</h3>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-100">{item.author}</span>
            <span>{formatReadableDateByLocale(item.date, locale)}</span>
            <span>{item.readTime ?? `${formatCompactNumberByLocale(item.views, locale)} ${t('contentPage.views')}`}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-300"
              >
                #{tag}
              </span>
            ))}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-4">
            {item.type === 'video' && item.externalUrl ? (
              <a
                href={item.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:opacity-80"
              >
                {t('contentPage.youtube')}
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : null}
            {linkedTourHref ? (
              <Link href={linkedTourHref} className={cn('inline-flex text-sm font-semibold text-primary transition hover:opacity-80')}>
                {t('contentPage.linkedTour')} →
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
