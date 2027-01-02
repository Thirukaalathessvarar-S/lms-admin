import {LinkButton} from '../../components/common/LinkButton.tsx'
import type {TeacherDateRowProps} from '../../interfaces/types.ts'

export function TeacherDateRow({item} : TeacherDateRowProps){
    return(
        <div className="list-row">
            <span className="icon-box"><i className={item.icon}></i></span>
            <div className="list-body">
                <div className="list-text">
                    <p title={item.title} className="card-title line-clamp-2 wrap-anywhere">{item.title}</p>
                    <p title={item.place} className="small-text line-clamp-2 wrap-anywhere">{item.place}</p>
                    <p className="meta-line">
                        <span><i className="fa-solid fa-calendar meta-icon"></i> {item.when}</span>
                        <span className="font-bold text-[color:var(--headline)]"><i className="fa-solid fa-clock meta-icon"></i> {item.left}</span>
                        {item.length!=='' && <span><i className="fa-solid fa-hourglass-half meta-icon"></i> {item.length}</span>}
                    </p>
                </div>
                <div className="list-action"><LinkButton to={item.to} label={item.label} icon={item.isOutside ? 'fa-solid fa-video' : undefined} variant="btn-line" isOutside={item.isOutside}></LinkButton></div>
            </div>
        </div>
    )
}
