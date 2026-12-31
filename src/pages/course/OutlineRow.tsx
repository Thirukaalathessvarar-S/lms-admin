import {Link} from 'react-router'
import {Badge} from '../../components/common/Badge.tsx'
import {StudentStatusBadge} from '../../components/common/StudentStatusBadge.tsx'
import type {OutlineRowProps} from '../../interfaces/types.ts'

// a lesson has a tick or an empty circle , work has its own icon and a state
export function OutlineRow({item} : OutlineRowProps){
    const lessonIcons : {[state:string]:string} = {done:'fa-solid fa-check' , locked:'fa-solid fa-lock' , cancelled:'fa-solid fa-ban'};
    const isWork = item.kind==='work';
    const box = isWork ? 'outline-box outline-box-work' : item.state==='done' ? 'outline-box outline-box-done' : 'outline-box';
    const icon = isWork ? item.icon : lessonIcons[item.state] ?? 'fa-regular fa-circle';
    const content = (
        <>
            <span title={item.state==='done' ? 'Done' : undefined} className={box}><i className={icon}></i></span>
            <span className="list-body">
                <span className="list-text">
                    <span className="card-title group-hover:underline underline-offset-4">{item.title}</span>
                    {item.state==='next' && <Badge label="Up next" icon="fa-solid fa-play" variant="badge-slate"></Badge>}
                    {item.state==='overdue' && <Badge label={item.note} icon="fa-solid fa-xmark" variant="badge-error"></Badge>}
                    {isWork && item.state!=='overdue' && <StudentStatusBadge status={item.state}></StudentStatusBadge>}
                    <span className="small-text">{item.text}</span>
                    {item.note!=='' && item.state!=='overdue' && <span className="label">{item.note}</span>}
                </span>
            </span>
        </>
    );

    if(item.to===''){
        return <div className="list-row">{content}</div>
    }
    return <Link to={item.to} className={item.state==='next' ? 'list-row next-row group' : 'list-row group'}>{content}</Link>
}
