import {Breadcrumb} from './Breadcrumb.tsx'
import type {PageHeadProps} from '../../interfaces/types.ts'

export function PageHead({title , count , text , links , children} : PageHeadProps){
    return(
        <div className="flex flex-col gap-[10px]">
            {links && <Breadcrumb links={links} current={title}></Breadcrumb>}
            <div className="flex flex-wrap justify-between items-center gap-[16px]">
                <div>{count ? <div className="flex flex-wrap items-center gap-[12px]"><h1>{title}</h1><span className="count-pill">{count}</span></div> : <h1>{title}</h1>}{text && <p className="mt-[6px]">{text}</p>}</div>
                {children && <div className="flex flex-wrap items-center gap-[10px]">{children}</div>}
            </div>
        </div>
    )
}
