import {Link} from 'react-router'
import {Avatar} from '../common/Avatar.tsx'
import {Badge} from '../common/Badge.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {PersonRowProps} from '../../interfaces/types.ts'

// one student's work in a list , a click opens it beside the list , on a phone in its place
export function PersonRow({row , to , isOpen , isPicked} : PersonRowProps){
    return(
        <Link to={to} className={`side-tab ${isOpen ? 'side-tab-active' : ''} ${isPicked ? '' : 'side-tab-start'}`}>
            <Avatar name={row.name}></Avatar>
            <span className="flex-1 flex flex-col items-start gap-[6px]">
                <span className="card-title wrap-anywhere">{row.name}</span>
                <span className="meta-line">{row.facts.map((fact)=><span key={fact.text}><i className={`${fact.icon} meta-icon`}></i> {fact.text}</span>)}</span>
                <span className="flex flex-wrap gap-[8px]"><StatusBadge status={row.status}></StatusBadge>{row.isUnsaved && <Badge label="Not saved" icon="fa-solid fa-pen" variant="badge-mustard"></Badge>}</span>
            </span>
            <span className="lg:hidden"><i className="fa-solid fa-chevron-right"></i></span>
        </Link>
    )
}
