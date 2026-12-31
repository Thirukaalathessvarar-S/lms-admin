import {Link , useParams , useSearchParams} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import useCountdown from '../../hooks/UseCountdown.ts'
import {examExit , handInTime} from '../../utils/examState.ts'
import {formatLeft} from '../../utils/format.ts'
import {isAnswered} from '../../utils/isAnswered.ts'

const WARN_SECONDS = 300;
const NOTICE_SECONDS = 12;      // how long the 5 minute notice stays

export function ExamHead(){
    const {examId} = useParams();
    const [searchParams] = useSearchParams();
    const {detail , attempt , courseId:foundId} = useSelector((state:RootState)=>state.studentExam);
    const isRunning = attempt?.status==='in_progress' && !!attempt.questions;
    const questions = attempt?.questions ?? [];
    const doneCount = questions.filter((question)=>isAnswered(question.answer)).length;
    const secondsLeft = useCountdown(isRunning ? handInTime(attempt) : undefined);
    const isEnding = secondsLeft <= WARN_SECONDS;
    const isNoticed = isEnding && secondsLeft > WARN_SECONDS - NOTICE_SECONDS;
    const exit = examExit(searchParams.get('courseId') || foundId);

    return(
        <header className="exam-bar on-dark">
            <div className="container exam-bar-inner">
                <div className="flex-1 max-sm:w-[100%] max-sm:flex-none flex items-center gap-[8px] overflow-hidden">
                    <Link to={exit.to} title={isRunning ? 'Leave, the clock goes on' : exit.label} className="exam-back"><i className="fa-solid fa-arrow-left"></i><span>{isRunning ? 'Leave' : exit.label}</span></Link>
                    <span className="flex-1 card-title on-dark-title line-clamp-2 max-md:line-clamp-1">{detail && detail.id===examId ? detail.title : 'Exam'}</span>
                </div>
                {isRunning &&
                    <div className="max-sm:w-[100%] flex justify-between items-center gap-[20px] max-sm:pb-[4px]">
                        <p className="font-bold whitespace-nowrap">{doneCount}&nbsp;of&nbsp;{questions.length} answered</p>
                        <p className={isEnding ? 'exam-clock exam-clock-ending' : 'exam-clock'}><i className="fa-solid fa-clock"></i>{formatLeft(secondsLeft)}</p>
                    </div>
                }
            </div>
            {isRunning && isNoticed && <div className="exam-notice"><p className="container"><i className="fa-solid fa-clock"></i> 5&nbsp;minutes left. Your answers are handed in when the time is over.</p></div>}
        </header>
    )
}
