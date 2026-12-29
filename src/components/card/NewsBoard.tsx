import type {NewsBoardProps} from '../../interfaces/types.ts'

// the one look of a notice list : heading and button above , the notices in a card
export function NewsBoard({heading , action , rows , children} : NewsBoardProps){
    return(
        <>
            <div className="flex flex-wrap justify-between items-center gap-[12px]">
                {heading}
                {action}
            </div>
            {children}
            {rows.length > 0 && <div className="panel"><div className="notice-list">{rows}</div></div>}
        </>
    )
}
