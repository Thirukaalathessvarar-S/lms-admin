import {useEffect} from 'react'
import {Link} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchExamChecklist} from '../../store/asyncThunk/examThunk.ts'
import {fetchEnrolledCourses} from '../../store/asyncThunk/enrollmentThunk.ts'
import {examStep} from '../../utils/examState.ts'
import {countWord , formatLength} from '../../utils/format.ts'
import {KeyFacts} from '../../components/common/KeyFacts.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {ExamStart} from './ExamStart.tsx'
import {ExamTries} from './ExamTries.tsx'
import type {ExamIntroProps} from '../../interfaces/types.ts'

export function ExamIntro({exam , courseId , openError , onOpen} : ExamIntroProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {attempts , checklist} = useSelector((state:RootState)=>state.studentExam);
    const course = useSelector((state:RootState)=>state.studentEnrollment.courses[courseId]);
    const step = examStep(exam , attempts);
    const isOver = step==='passed' || step==='used_up' || step==='closed';
    const isLocked = step==='not_open';
    const openItems = checklist?.courseId===courseId ? checklist.items : [];

    // the name of the course over the title
    useEffect(()=>{
        if(courseId===''){
            return;
        }
        const request = dispatch(fetchEnrolledCourses({ids:[courseId] , token}));
        return ()=>{
            request.abort();
        };
    },[courseId , token])

    // a locked exam lists what is still open , each with a link to it
    useEffect(()=>{
        if(!isLocked || courseId===''){
            return;
        }
        const request = dispatch(fetchExamChecklist({id:courseId , token}));
        return ()=>{
            request.abort();
        };
    },[isLocked , courseId , token])

    return(
        <div className="student-page">
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600} className="w-[60%] max-lg:w-[100%] flex flex-col gap-[24px]">
                    <div>{course && <p className="eyebrow">{course.title}</p>}<h1>{exam.title}</h1></div>
                    {!isOver && exam.instructions.trim()!=='' && <div className="max-lg:hidden flex flex-col gap-[8px]"><h2 className="side-title">Before You Start</h2><p className="whitespace-pre-line wrap-anywhere body-text">{exam.instructions}</p></div>}
                </div>
                <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1600} className="w-[36%] max-lg:w-[100%] buy-card">
                    <ExamStart exam={exam} courseId={courseId} onOpen={onOpen}></ExamStart>
                    {!isOver && <KeyFacts facts={[
                        {icon:'fa-solid fa-circle-question' , label:'Size' , value:countWord(exam.questionCount , 'question')},
                        {icon:'fa-solid fa-clock' , label:'Time' , value:formatLength(exam.timeLimitSeconds)},
                        {icon:'fa-solid fa-bullseye' , label:'To pass' , value:`${exam.passPercent}%`},
                        ...(attempts.length===0 ? [{icon:'fa-solid fa-repeat' , label:'Tries' , value:`${exam.maxAttempts}\u00a0allowed`}] : [])
                    ]}></KeyFacts>}
                </div>
            </div>
            {!isOver && exam.instructions.trim()!=='' && <div className="lg:hidden flex flex-col gap-[8px]"><h2 className="side-title">Before You Start</h2><p className="whitespace-pre-line wrap-anywhere body-text">{exam.instructions}</p></div>}
            {isLocked && openItems.length > 0 &&
                <section id="exam-open-work" className="flex flex-col gap-[16px]">
                    <ListHead title="Still to Do" count={`${openItems.length}\u00a0left`}></ListHead>
                    {openItems.map((item)=>(
                        <Link key={item.id} to={item.to} className="list-row group">
                            <span className="outline-box"><i className="fa-regular fa-circle"></i></span>
                            <span className="list-text"><span className="card-title group-hover:underline underline-offset-4">{item.title}</span><span className="small-text">{item.note}</span></span>
                        </Link>
                    ))}
                </section>
            }
            <ExamTries shownId="" openError={openError} onOpen={onOpen}></ExamTries>
        </div>
    )
}
