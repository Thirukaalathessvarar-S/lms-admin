import {Badge} from '../common/Badge.tsx'
import {FactList} from '../common/FactList.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {StudentStatusBadge} from '../common/StudentStatusBadge.tsx'
import type {WorkRowProps} from '../../interfaces/types.ts'

// a quiz , an assignment or an exam : its state , why , its facts and the next step
export function WorkRow({row , isMain} : WorkRowProps){
    return(
        <div className="list-row">
            <span className="icon-box"><i className={row.icon}></i></span>
            <div className="list-body">
                <div className="list-text">
                    <p title={row.title} className="card-title line-clamp-2">{row.title}</p>
                    <span className="flex flex-wrap items-center gap-[8px]"><StudentStatusBadge status={row.state}></StudentStatusBadge>{row.isRequired && <Badge label="Required" icon="fa-solid fa-flag" variant="badge-mustard"></Badge>}</span>
                    {row.note!=='' && <p className="small-text">{row.note}</p>}
                    <FactList facts={row.facts}></FactList>
                </div>
                <div className="list-action"><LinkButton to={row.to} label={row.label} variant={isMain ? 'btn btn-main btn-named' : 'btn-line btn-line-main btn-named'}></LinkButton></div>
            </div>
        </div>
    )
}
