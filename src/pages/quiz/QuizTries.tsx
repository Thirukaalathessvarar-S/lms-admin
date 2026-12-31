import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {formatDay , formatLength} from '../../utils/format.ts'
import {roundPercent} from '../../utils/workState.ts'
import {Button} from '../../components/common/Button.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {StudentStatusBadge} from '../../components/common/StudentStatusBadge.tsx'
import type {QuizAttempt , QuizTriesProps} from '../../interfaces/types.ts'

// earlier tries , newest first , a score shows only when it is out
export function QuizTries({shownId , onOpen} : QuizTriesProps){
    const attempts = useSelector((state:RootState)=>state.studentQuiz.attempts);
    const best = attempts.reduce((top , attempt)=>Math.max(top , attempt.scorePercent ?? 0) , 0);

    function timeTaken(attempt:QuizAttempt){
        return attempt.submittedAt ? formatLength((new Date(attempt.submittedAt).getTime() - new Date(attempt.startedAt).getTime()) / 1000) : '';
    }

    if(attempts.length===0){
        return null;
    }
    return(
        <section id="quiz-tries" className="flex flex-col gap-[20px]">
            <ListHead title="Your Tries" count={`${attempts.length}\u00a0${attempts.length===1 ? 'try' : 'tries'}`} text={best > 0 ? `Your best score so far is ${roundPercent(best)}%.` : undefined}></ListHead>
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
