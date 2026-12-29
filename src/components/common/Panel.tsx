import type {PanelProps} from '../../interfaces/types.ts'

export function Panel({id , title , newCount = 0 , text , action , children} : PanelProps){
    return(
        <section id={id} className="panel">
            <div className="flex flex-wrap justify-between items-center gap-[12px]">
                <div>
                    <div className="flex flex-wrap items-center gap-[10px]"><h3>{title}</h3>{newCount > 0 && <span className="badge badge-mustard">{newCount} new</span>}</div>
                    {text && <p className="caption">{text}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    )
}
