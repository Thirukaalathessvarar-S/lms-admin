import {Link} from 'react-router'
import {FactList} from '../common/FactList.tsx'
import type {CourseTileProps} from '../../interfaces/types.ts'

// the one course card : picture , facts , title , a few lines and the buttons
export function CourseTile({cover , title , to , facts , footer , children} : CourseTileProps){
    return(
        <article className="course-tile">
            {to ? <Link to={to} title={title} className="cursor-pointer">{cover}</Link> : cover}
            <FactList facts={facts}></FactList>
            {to ? <Link to={to} className="tile-link"><span className="card-title line-clamp-2">{title}</span></Link> : <p className="card-title line-clamp-2">{title}</p>}
            {children}
            {footer && <div className="mt-auto flex flex-wrap items-center gap-[8px]">{footer}</div>}
        </article>
    )
}
