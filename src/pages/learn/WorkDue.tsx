import useCountdown from '../../hooks/UseCountdown.ts'
import {formatDay , formatLeft , isPast} from '../../utils/format.ts'
import type {WorkDueProps} from '../../interfaces/types.ts'

// the due date with the time left , or how late it is
export function WorkDue({dueAt , marks} : WorkDueProps){
    const secondsLeft = useCountdown(dueAt);
    const isLate = isPast(dueAt);

    return(
        <p className="meta-line">
            <span><i className="fa-solid fa-calendar meta-icon"></i> Due {formatDay(dueAt , true)}</span>
            {!isLate && <span className="font-bold text-[color:var(--headline)]"><i className="fa-solid fa-clock meta-icon"></i> {formatLeft(secondsLeft)}</span>}
            {isLate && <span className="font-bold text-[color:var(--headline)]"><i className="fa-solid fa-calendar-check meta-icon"></i> Due date passed</span>}
            <span><i className="fa-solid fa-star meta-icon"></i> {marks}&nbsp;marks</span>
        </p>
    )
}
