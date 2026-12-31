import type {ListHeadProps} from '../../interfaces/types.ts'

export function ListHead({title , count , text , isTab , children} : ListHeadProps){
    return(
        <div className={isTab ? 'list-head tab-head' : 'list-head'}>
            <div>
                <div className="flex flex-wrap items-center gap-[10px]"><h2>{title}</h2>{count && <span className="count-pill">{count}</span>}</div>
                {text && <p className="mt-[4px] small-text">{text}</p>}
            </div>
            {children}
        </div>
    )
}
