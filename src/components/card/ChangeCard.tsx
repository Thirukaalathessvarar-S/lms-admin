import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {fieldLabels} from '../../constants/fieldLabels.ts'
import {fieldText} from '../../utils/fieldText.ts'
import {isSameValue} from '../../utils/changedFields.ts'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {ChangeCardProps} from '../../interfaces/types.ts'

// the changed fields of one item , the live value beside the new one
export function ChangeCard({icon , title , status , live , content} : ChangeCardProps){
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const fields = Object.entries(content).filter(([field , value])=>fieldLabels[field] && (live===null ? value!==null && value!=='' : live[field]===undefined || !isSameValue(value , live[field])));

    return(
        <div className="flex flex-col gap-[12px]">
            <div className="card-head sage"><p className="card-title"><i className={icon}></i> {title}</p><StatusBadge status={status}></StatusBadge></div>
            {fields.map(([field , value])=>(
                <div key={field} className="flex max-md:flex-col items-start gap-x-[2%] gap-y-[4px] px-[20px] max-sm:px-[8px]">
                    <p className="label w-[20%] max-md:w-[100%]">{fieldLabels[field]}</p>
                    {live && <p className="w-[37%] max-md:w-[100%] wrap-anywhere whitespace-pre-line line-clamp-6"><span className="caption">Now: </span>{live[field]===undefined ? 'see the live item' : fieldText(field , live[field] , lessons)}</p>}
                    <p className={live ? 'w-[37%] max-md:w-[100%] wrap-anywhere whitespace-pre-line line-clamp-6' : 'w-[76%] max-md:w-[100%] wrap-anywhere whitespace-pre-line line-clamp-6'}>{live && <span className="caption">New: </span>}<span className="font-semibold text-[color:var(--headline)]">{fieldText(field , value , lessons)}</span></p>
                </div>
            ))}
        </div>
    )
}
