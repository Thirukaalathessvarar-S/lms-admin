import {Link} from 'react-router'
import {shortTitle} from '../../utils/actionLabel.ts'
import {RowMenu} from '../common/RowMenu.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {ContentRowProps} from '../../interfaces/types.ts'

// one lesson , class , quiz , assignment or exam of a course
export function ContentRow({icon , title , name , to , facts , statuses , action , actions , children} : ContentRowProps){
    const shortName = name ?? shortTitle(title);

    return(
        <div className="list-row">
            <span className="icon-box"><i className={icon}></i></span>
            <div className="list-body">
                <div className="list-text">
                    {to ? <Link to={to} title={title} className="tile-link"><span className="card-title line-clamp-2 wrap-anywhere">{title}</span></Link> : <p title={title} className="card-title line-clamp-2 wrap-anywhere">{title}</p>}
                    {(statuses.length > 0 || children) && <div className="flex flex-wrap items-center gap-[8px]">{statuses.map((status)=><StatusBadge key={status} status={status}></StatusBadge>)}{children}</div>}
                    <p className="meta-line">{facts.map((fact)=><span key={fact.text}><i className={`${fact.icon} meta-icon`}></i> {fact.text}</span>)}</p>
                </div>
                <div className="list-action list-action-stack">
                    {action}
                    <RowMenu title={`More for ${title}`} label={`More for ${shortName}`} actions={actions}></RowMenu>
                </div>
            </div>
        </div>
    )
}
