import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {formatDay , formatLength} from '../../utils/format.ts'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {StudentStatusBadge} from '../../components/common/StudentStatusBadge.tsx'
import {roundPercent} from '../../utils/workState.ts'
import type {ExamAttempt , ExamTriesProps} from '../../interfaces/types.ts'

export function ExamTries({shownId , openError , onOpen} : ExamTriesProps){
    const {attempts , detail} = useSelector((state:RootState)=>state.studentExam);
    const allowed = Math.max(detail?.maxAttempts ?? 0 , attempts.length);
    const left = allowed - attempts.length;

    function timeTaken(attempt:ExamAttempt){
        return attempt.submittedAt ? formatLength((new Date(attempt.submittedAt).getTime() - new Date(attempt.startedAt).getTime()) / 1000) : '';
    }

    if(attempts.length===0){
        return null;
    }
    return(
        <section id="exam-tries" className="flex flex-col gap-[20px]">
            <ListHead title="Your Tries" count={`${attempts.length}\u00a0of\u00a0${allowed}\u00a0used`} text={attempts.some((attempt)=>attempt.isPassed) ? undefined : left===0 ? 'No tries left.' : `${left} ${left===1 ? 'try' : 'tries'} left.`}></ListHead>
            <FailNote message={openError}></FailNote>
            {attempts.map((attempt , index)=>(
                <div key={attempt.id} className="list-row">
                    <span className="icon-box"><i className="fa-solid fa-file-lines"></i></span>
                    <div className="list-body">
                        <div className="list-text">
                            <p className="card-title">Try {attempts.length - index}{attempt.scorePercent!==null && `, ${roundPercent(attempt.scorePercent)}%`}</p>
                            <StudentStatusBadge status={attempt.scorePercent===null ? attempt.status : attempt.isPassed ? 'passed' : 'failed'}></StudentStatusBadge>
                            <p className="meta-line">
                                <span><i className="fa-solid fa-calendar meta-icon"></i> {formatDay(attempt.startedAt , true)}</span>
                                {timeTaken(attempt)!=='' && <span><i className="fa-solid fa-clock meta-icon"></i> Took {timeTaken(attempt)}</span>}
                            </p>
                        </div>
                        <div className="list-action">
                            {attempt.id===shownId ? <span className="label">Shown above</span> : attempt.status!=='in_progress' && <Button label={`See try ${attempts.length - index}`} variant="btn-line" onClick={()=>onOpen(attempt.id)}></Button>}
                        </div>
                    </div>
                </div>
            ))}
        </section>
    )
}
