import useCountdown from '../../hooks/UseCountdown.ts'
import {formatDay , formatLeft} from '../../utils/format.ts'
import {Badge} from '../../components/common/Badge.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import type {ComingRowProps} from '../../interfaces/types.ts'

export function ComingRow({item , isMain} : ComingRowProps){
    const secondsLeft = useCountdown(item.state==='late' ? undefined : item.at);
    const isStart = item.word==='Starts' || item.word==='Opens';

    return(
        <div className="list-row">
            <span className="icon-box"><i className={item.icon}></i></span>
            <div className="list-body">
                <div className="list-text">
                    <p title={item.title} className="card-title line-clamp-2">{item.title}</p>
                    <p className="small-text wrap-anywhere">{item.courseTitle}</p>
                    {item.state==='late' ?
                        <Badge label={`Late, due ${formatDay(item.at)}`} icon="fa-solid fa-xmark" variant="badge-error"></Badge>
                        : <p className="meta-line">
                            <span><i className="fa-solid fa-calendar meta-icon"></i> {item.word} {formatDay(item.at , true)}</span>
                            <span className="font-bold text-[color:var(--headline)]"><i className="fa-solid fa-clock meta-icon"></i> {isStart ? startsIn(secondsLeft) : formatLeft(secondsLeft)}</span>
                            {item.length!=='' && <span><i className="fa-solid fa-hourglass-half meta-icon"></i> {item.length}</span>}
                        </p>
                    }
                </div>
                <div className="list-action"><LinkButton to={item.to} label={item.label} variant={isMain ? 'btn btn-main' : 'btn-line'}></LinkButton></div>
            </div>
        </div>
    )
}

// something that has not started yet counts towards its start
function startsIn(seconds:number){
    return `in\u00a0${formatLeft(seconds).replace('\u00a0left' , '')}`;
}
