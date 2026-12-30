import type {KeyFactsProps} from '../../interfaces/types.ts'

export function KeyFacts({facts} : KeyFactsProps){
    return(
        <ul className="flex flex-col gap-[12px]">
            {facts.map((fact)=>(
                <li key={fact.label} className="fact-row">
                    <i className={`${fact.icon} fa-fw meta-icon mt-[3px]`}></i>
                    <span className="w-[38%]">{fact.label}</span>
                    <span className="flex-1 font-bold wrap-anywhere">{fact.value}</span>
                </li>
            ))}
        </ul>
    )
}
