import {Link} from 'react-router'
import {shortTitle} from '../../utils/actionLabel.ts'
import {RowMenu} from '../common/RowMenu.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {ContentRowProps} from '../../interfaces/types.ts'

// one lesson , class , quiz , assignment or exam of a course
export function ContentRow({icon , title , name , to , facts , moreFacts = [] , statuses , extras , action , actions , children} : ContentRowProps){
    const shortName = name ?? shortTitle(title);

    return(
        <div className="list-row">
            <span className="icon-box"><i className={icon}></i></span>
            <div className="list-body">
                <div className="list-text">
                    {to ? <Link to={to} title={title} className="tile-link"><span className="card-title line-clamp-2 wrap-anywhere">{title}</span></Link> : <p title={title} className="card-title line-clamp-2 wrap-anywhere">{title}</p>}
                    {(statuses.length > 0 || children || extras) && <div className="flex flex-wrap items-center gap-[8px]">{statuses.map((status)=><StatusBadge key={status} status={status}></StatusBadge>)}{children}<span className="flex flex-wrap gap-[8px] max-sm:hidden">{extras}</span></div>}
                    <p className="meta-line">{facts.map((fact)=><span key={fact.text}><i className={`${fact.icon} meta-icon`}></i> {fact.text}</span>)}{moreFacts.map((fact)=><span key={fact.text} className="max-sm:hidden"><i className={`${fact.icon} meta-icon`}></i> {fact.text}</span>)}</p>
                </div>
                <div className="list-action list-action-stack">
                    {action}
                    <RowMenu title={`More for ${title}`} label={`More for ${shortName}`} actions={actions}></RowMenu>
                </div>
                {(extras || moreFacts.length > 0) &&
                    <div className="hidden max-sm:flex flex-col items-start gap-[8px]">
                        {moreFacts.length > 0 && <p className="meta-line">{moreFacts.map((fact)=><span key={fact.text}><i className={`${fact.icon} meta-icon`}></i> {fact.text}</span>)}</p>}
                        {extras && <div className="flex flex-wrap gap-[8px]">{extras}</div>}
                    </div>
                }
            </div>
        </div>
    )
}
