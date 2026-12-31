import {useState} from 'react'
import {Button} from './Button.tsx'
import {Star} from './Star.tsx'
import {ErrorText} from './ErrorText.tsx'
import type {StarInputProps} from '../../interfaces/types.ts'

export function StarInput({name , defaultValue , error , onChange} : StarInputProps){
    const [rating , setRating] = useState<number>(defaultValue);

    return(
        <div>
            <p className="label">Rating *</p>
            <input type="hidden" name={name} value={rating || ''}></input>
            <div className="flex flex-wrap items-center gap-[4px] mt-[6px]">
                {[1 , 2 , 3 , 4 , 5].map((star)=>(
                    <Button key={star} label="" title={`${star} of 5`} variant="star-button" onClick={()=>{setRating(star);onChange()}}><Star fill={star <= rating ? 'fa-solid fa-star' : ''}></Star></Button>
                ))}
                <span className="label">{rating > 0 ? `${rating}\u00a0of\u00a05` : 'Not rated yet'}</span>
            </div>
            <ErrorText message={error}></ErrorText>
        </div>
    )
}
