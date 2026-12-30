'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useSitePreferences } from '@/components/preferences/SitePreferencesProvider';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const { t } = useSitePreferences();

  if (totalPages <= 1) {
    return null;
  }
  const size = Math.min(5, totalPages);
  const start = Math.max(1, Math.min(page - 2, totalPages - size + 1));
  const pages = Array.from({ length: size }, (_, i) => start + i);
  const box = 'h-11 w-11 border border-slate-200 text-sm font-semibold';

  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((first, second) => first - second);

  return (
<<<<<<< HEAD
    <nav aria-label={t('tours.pagination')} className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <Button variant="ghost" size="sm" onClick={() => onPageChange(page - 1)} disabled={page <= 1} iconLeft={<ChevronLeft className="h-4 w-4" />}>
        {t('tours.previousPage')}
      </Button>
      {pages.map((current, index) => {
        return (
          <span key={current} className="inline-flex items-center gap-2">
            {index > 0 && current - pages[index - 1] > 1 ? <span aria-hidden="true">…</span> : null}
            <button
              type="button"
              aria-current={current === page ? 'page' : undefined}
              className={cn(
                'h-10 w-10 rounded-full text-sm font-semibold transition',
                current === page ? 'bg-primary text-white shadow-soft' : 'bg-white text-slate-600 hover:bg-slate-100'
              )}
              onClick={() => onPageChange(current)}
            >
              {current}
            </button>
          </span>
        );
      })}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        iconRight={<ChevronRight className="h-4 w-4" />}
      >
        {t('tours.nextPage')}
      </Button>
    </nav>
=======
  <div className="mt-10 flex justify-center">
    {page > 1 && (
      <>
        <button className={box} aria-label="Первая" onClick={() => onPageChange(1)}>«</button>
        <button className={box} aria-label="Назад" onClick={() => onPageChange(page - 1)}>‹</button>
      </>
    )}
    {pages.map((n) => (
      <button
        key={n}
        className={cn(box, n === page ? 'bg-primary text-white' : 'bg-white text-slate-600')}
        onClick={() => onPageChange(n)}
      >
        {n}
      </button>
    ))}
    {page < totalPages && (
      <>
        <button className={box} aria-label="Вперед" onClick={() => onPageChange(page + 1)}>›</button>
        <button className={box} aria-label="Последняя" onClick={() => onPageChange(totalPages)}>»</button>
      </>
    )}
  </div>
>>>>>>> team/main
  );
}
