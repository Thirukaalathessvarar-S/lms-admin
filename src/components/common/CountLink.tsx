import {Link} from 'react-router'
import type {CountLinkProps} from '../../interfaces/types.ts'

export function CountLink({to , label , count} : CountLinkProps){
    return(
        <Link to={to} className="count-link">
            <span>{label}</span>
            <span className="flex items-center gap-[10px]"><span className="badge-count">{count}</span><i className="fa-solid fa-arrow-right"></i></span>
        </Link>
    )
}
