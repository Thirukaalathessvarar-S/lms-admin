import {Link} from 'react-router'
import {RowMenu} from '../common/RowMenu.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {ContentRowProps} from '../../interfaces/types.ts'

// one lesson , class , quiz , assignment or exam of a course
export function ContentRow({icon , title , to , text , statuses , actions , children} : ContentRowProps){
    return(
        <div className="row-card row-card-nowrap">
            <div className="w-[86%] flex items-center gap-[14px]">
                <span className="icon-box max-sm:hidden"><i className={icon}></i></span>
                <div className="w-[88%] max-sm:w-[100%] flex flex-col items-start gap-[4px]">
                    {to ? <Link to={to} className="card-title link">{title}</Link> : <p className="card-title">{title}</p>}
                    <p className="small-text">{text}</p>
                    {(statuses.length > 0 || children) && <div className="flex flex-wrap items-center gap-[8px]">{statuses.map((status)=><StatusBadge key={status} status={status}></StatusBadge>)}{children}</div>}
                </div>
            </div>
            <RowMenu title={`Actions for ${title}`} actions={actions}></RowMenu>
        </div>
    )
}
