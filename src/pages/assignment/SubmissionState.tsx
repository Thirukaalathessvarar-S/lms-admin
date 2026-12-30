import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {formatDay} from '../../utils/format.ts'
import {StudentStatusBadge} from '../../components/common/StudentStatusBadge.tsx'
import {Badge} from '../../components/common/Badge.tsx'
import type {SubmissionStateProps} from '../../interfaces/types.ts'

const stateTexts : {[status:string]:string} = {
    draft:'Your draft is saved. It counts when you hand it in.',
    submitted:'Your teacher marks it next. You can still change it until then.',
    graded:'Your teacher is checking it. You see the marks here when it comes back.',
    returned:'Your work came back from your teacher.'
};

// where the work stands , the marks and the teacher's words come first
export function SubmissionState({isClosed} : SubmissionStateProps){
    const {submission , detail} = useSelector((state:RootState)=>state.studentAssignment);
    const isReturned = submission?.status==='returned';
    const isPassed = (submission?.marks ?? 0) >= (detail?.passMarks ?? 0);

    if(!submission){
        return isClosed ? <div className="flex flex-col items-start gap-[8px]"><StudentStatusBadge status="closed"></StudentStatusBadge><p className="body-text">The last date is over, so this work can not be handed in any more.</p></div> : null;
    }
    return(
        <div className="flex flex-col gap-[28px]">
            <section id="work-state" className="flex flex-col items-start gap-[10px]">
                <div className="flex flex-wrap items-center gap-[8px]"><StudentStatusBadge status={submission.status}></StudentStatusBadge>{submission.isLate && <Badge label="Handed in late" icon="fa-solid fa-clock" variant="badge-dark"></Badge>}{isReturned && <StudentStatusBadge status={isPassed ? 'passed' : 'failed'}></StudentStatusBadge>}</div>
                {isReturned && <p className="stat-number">{submission.marks}&nbsp;of&nbsp;{detail?.maxMarks}&nbsp;marks</p>}
                <p className="body-text">{isClosed && submission.status==='draft' ? 'The last date is over and this draft was not handed in.' : stateTexts[submission.status]}</p>
                {submission.submittedAt && <p className="meta-line"><span><i className="fa-solid fa-paper-plane meta-icon"></i> Handed in {formatDay(submission.submittedAt , true)}</span></p>}
            </section>
            {submission.feedback &&
                <section id="work-feedback" className="flex flex-col gap-[8px]">
                    <h2 className="side-title">From Your Teacher</h2>
                    <p className="whitespace-pre-line wrap-anywhere body-text">{submission.feedback}</p>
                </section>
            }
        </div>
    )
}
