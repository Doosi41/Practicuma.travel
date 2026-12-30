<<<<<<< HEAD
'use client';

import { ToursExplorer } from '@/components/tours/ToursExplorer';
import type { Tour } from '@/lib/types';

export default function ToursClient({ tours }: { tours: Tour[] }) {
  return <ToursExplorer tours={tours} />;
=======
'use client'

import { useState, useEffect } from 'react'
import { getAllTours } from '@/lib/api'
import { useSearchParams } from "next/navigation"
import { ToursExplorer } from "@/components/tours/ToursExplorer"
import { parseTourSearchParams } from "@/lib/utils"
import type  { Tour } from '@/lib/types'

export default function ToursClient()  {
    const [tours, setTours] = useState<Tour[]>([])
    const [isLoading, setFlag] = useState(true)
    const [errText, setErrText] = useState<string | null>(null);

    useEffect( () => {
        getAllTours().then( (list) => setTours(list))
        .catch( () => setErrText('не удалось получить туры') )
        .finally( () => setFlag(false))
    }, [])

    const searchParams = useSearchParams() 
    const rawParams = Object.fromEntries(searchParams.entries())
    const initialFilters = parseTourSearchParams(rawParams)

    if (isLoading) return <div>Загрузка</div>
    if (errText) return <div>{errText}</div>

    return <ToursExplorer tours={tours} initialFilters={initialFilters} />

>>>>>>> team/main
}
