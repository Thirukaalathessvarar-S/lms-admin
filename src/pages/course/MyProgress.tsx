import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {nextStep} from '../../utils/courseOutline.ts'
import {formatDate , formatLength , levelWord} from '../../utils/format.ts'
import {KeyFacts} from '../../components/common/KeyFacts.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {courseAction} from '../../utils/actionLabel.ts'
import {Meter} from '../../components/common/Meter.tsx'
import type {JoinedCourseProps} from '../../interfaces/types.ts'

export function MyProgress({course , enrollment} : JoinedCourseProps){
    const {outlooks , quizzes} = useSelector((state:RootState)=>state.studentEnrollment);
    const certificate = useSelector((state:RootState)=>state.studentCertificate.items.find((item)=>item.courseId===course.id && !item.revokedAt));
    const outlook = outlooks.find((item)=>item.courseId===course.id);
    const counted = (outlook?.lessons ?? []).filter((lesson)=>!lesson.cancelledAt);
    const isDone = enrollment.status==='completed';
    const next = outlook ? nextStep(outlook , quizzes) : null;

    // the button names what comes next
    function renderAction(){
        if(certificate){
            return <LinkButton to="/certificates" label="Get your certificate" icon="fa-solid fa-award" variant="btn btn-main"></LinkButton>
        }
        if(!isDone && next){
            return <LinkButton to={next.to} label={next.label} variant="btn btn-main"></LinkButton>
        }
        if(outlook && counted.length===0){
            return null;      // nothing to start yet , the list says why
        }
        return <LinkButton to={`/learn/${course.id}`} label={courseAction(course.title , enrollment.progressPercent , isDone)} variant="btn btn-main"></LinkButton>
    }

    return(
        <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1600} className="buy-card">
            <h2 className="side-title">{isDone ? 'Course Finished' : 'Your Progress'}</h2>
            {isDone && enrollment.completedAt && <p className="good-text"><i className="fa-solid fa-circle-check mt-[4px]"></i>Finished on {formatDate(enrollment.completedAt)}</p>}
            <Meter percent={enrollment.progressPercent}></Meter>
            {counted.length > 0 && <p className="small-text">{counted.filter((lesson)=>lesson.isCompleted).length}&nbsp;of&nbsp;{counted.length} lessons done</p>}
            <div>{renderAction()}</div>
            {isDone && !certificate && <p className="small-text">Your certificate shows up under Certificates when it is ready.</p>}
            <KeyFacts facts={[{icon:'fa-solid fa-signal' , label:'Level' , value:levelWord(course.level)} , ...(course.totalDurationSeconds > 0 ? [{icon:'fa-solid fa-clock' , label:'Video length' , value:formatLength(course.totalDurationSeconds)}] : [])]}></KeyFacts>
        </div>
    )
}
