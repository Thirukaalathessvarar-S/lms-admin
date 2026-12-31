import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import useCountdown from '../../hooks/UseCountdown.ts'
import {lateNote} from '../../utils/courseWork.ts'
import {formatDay , formatLeft , isPast} from '../../utils/format.ts'
import {Badge} from '../../components/common/Badge.tsx'
import type {AssignmentHeadProps} from '../../interfaces/types.ts'

// the due date with the time left , work not handed in after it is late
export function AssignmentDue({assignment} : AssignmentHeadProps){
    const submission = useSelector((state:RootState)=>state.studentAssignment.submission);
    const secondsLeft = useCountdown(assignment.dueAt);
    const isHandedIn = !!submission && submission.status!=='draft';
    const isLate = isPast(assignment.dueAt) && !isHandedIn;

    if(isLate){
        return <div className="flex flex-col items-start gap-[6px]"><Badge label={`Late, due ${formatDay(assignment.dueAt , true)}`} icon="fa-solid fa-xmark" variant="badge-error"></Badge>{!isPast(assignment.cutOffAt) && <p className="small-text">{lateNote(assignment)}</p>}</div>
    }
    return(
        <div className="flex flex-col gap-[4px]">
            <p className="meta-line">
                <span><i className="fa-solid fa-calendar meta-icon"></i> Due {formatDay(assignment.dueAt , true)}</span>
                {!isHandedIn && <span className="font-bold text-[color:var(--headline)]"><i className="fa-solid fa-clock meta-icon"></i> {formatLeft(secondsLeft)}</span>}
            </p>
            {!isHandedIn && <p className="small-text">{lateNote(assignment)}</p>}
        </div>
    )
}
