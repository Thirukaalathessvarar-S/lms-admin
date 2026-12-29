import {Link} from 'react-router'
import type {DashboardRowProps} from '../../interfaces/types.ts'

export function DashboardRow({to , title , text} : DashboardRowProps){
    return(
        <Link to={to} className="row-card row-link">
            <div className="w-[88%] flex flex-col gap-[2px]">
                <p className="card-title wrap-anywhere">{title}</p>
                <p className="small-text wrap-anywhere">{text}</p>
            </div>
            <i className="fa-solid fa-arrow-right"></i>
        </Link>
    )
}
