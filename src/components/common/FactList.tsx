import type {FactListProps} from '../../interfaces/types.ts'

export function FactList({facts} : FactListProps){
    return(
        <ul className="flex flex-wrap gap-x-[16px] gap-y-[6px]">
            {facts.map((fact)=>(
                <li key={fact.text} className="small-text flex items-center gap-[6px]"><i className={`${fact.icon} meta-icon`}></i>{fact.text}</li>
            ))}
        </ul>
    )
}
