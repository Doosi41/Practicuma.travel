
import { Suspense } from 'react';
import  ToursClient  from './ToursClient'

export default function ToursPage(){

  return (
    <Suspense fallback = {<span>Wait...</span>}> 
      <ToursClient /> 
    </Suspense>
  )

}
