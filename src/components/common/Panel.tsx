import type {PanelProps} from '../../interfaces/types.ts'

export function Panel({id , title , text , action , children} : PanelProps){
    return(
        <section id={id} className="panel">
            <div className="flex flex-wrap justify-between items-center gap-[12px]">
                <div>
                    <h3>{title}</h3>
                    {text && <p className="caption">{text}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    )
}
