'use client';

import { ToursExplorer } from '@/components/tours/ToursExplorer';
import type { Tour } from '@/lib/types';

export default function ToursClient({ tours }: { tours: Tour[] }) {
  return <ToursExplorer tours={tours} />;
}
