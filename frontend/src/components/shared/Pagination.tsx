'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }
  const size = Math.min(5, totalPages);
  const start = Math.max(1, Math.min(page - 2, totalPages - size + 1));
  const pages = Array.from({ length: size }, (_, i) => start + i);
  const box = 'h-11 w-11 border border-slate-200 text-sm font-semibold';

  return (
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
  );
}
