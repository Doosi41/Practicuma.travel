'use client'
import { useState, useEffect } from 'react'
import { useSearchParams } from "next/navigation"
import { getTourBySlug } from '@/lib/api'
import type  { Tour } from '@/lib/types'
import { TourDetail } from '@/components/tours/TourDetail'


export default function TourDetailClient() {
    const slug = useSearchParams().get('slug')
    const [tour, setTour] = useState<Tour | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [errText, setErrText] = useState<string | null>(null)
    useEffect( () => {
        if (!slug) {
            setTour(null)
            setIsLoading(false)
            setErrText(null)
            return
        }
        setIsLoading(true)
        setErrText(null)
        getTourBySlug(slug).then( (foundTour) => setTour(foundTour))
        .catch( () => setErrText('не удалось получить тур') )
        .finally( () => setIsLoading(false))  

        




    }, [slug])

    useEffect(() => {
    if (tour) document.title = `${tour.title.split('|')[0]?.trim()} | Practicuma Travel`
    }, [tour])

    if (isLoading) return <div>Загрузка</div>
    if (errText) return <div>{errText}</div>
    if (!tour) return <div>Тур не найден</div>
    return <TourDetail tour={tour}/>
}