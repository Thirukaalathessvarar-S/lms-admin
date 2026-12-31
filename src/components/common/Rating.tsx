import {countWord , glue} from '../../utils/format.ts'
import {Star} from './Star.tsx'
import type {RatingProps} from '../../interfaces/types.ts'

export function Rating({average , count} : RatingProps){
    if(count===0){
        return <span className="small-text">No reviews yet</span>
    }
    return(
        <span className="inline-flex flex-wrap items-center gap-x-[8px] small-text">
            <span className="label">{glue(`${average.toFixed(1)} of 5`)}</span>
            <span className="inline-flex gap-[2px]">
                {[1 , 2 , 3 , 4 , 5].map((star)=>(
                    <Star key={star} fill={average >= star - 0.25 ? 'fa-solid fa-star' : average >= star - 0.75 ? 'fa-solid fa-star-half' : ''}></Star>
                ))}
            </span>
            {count!==undefined && <span>{countWord(count , 'review')}</span>}
        </span>
    )
}
