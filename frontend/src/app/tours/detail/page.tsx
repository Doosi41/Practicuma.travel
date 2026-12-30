import { Suspense } from 'react';
import TourDetailClient from './TourDetailClient'

export default function TourDetailPage(){

return (
    <Suspense fallback = {<span>Wait...</span>}> 
    <TourDetailClient /> 
    </Suspense>
)

}