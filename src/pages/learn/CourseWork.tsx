import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {studentFetchAssignments} from '../../store/asyncThunk/assignmentThunk.ts'
import {studentFetchExams} from '../../store/asyncThunk/examThunk.ts'
import {examState} from '../../utils/examState.ts'
import {countWord , formatDay , formatLength , isPast} from '../../utils/format.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Badge} from '../../components/common/Badge.tsx'
import {StudentStatusBadge} from '../../components/common/StudentStatusBadge.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {Button} from '../../components/common/Button.tsx'
import {WorkDue} from './WorkDue.tsx'
import type {CoursePanelProps} from '../../interfaces/types.ts'

export function CourseWork({courseId} : CoursePanelProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const assignment = useSelector((state:RootState)=>state.studentAssignment);
    const exam = useSelector((state:RootState)=>state.studentExam);
    const [,setSearchParams] = useSearchParams();
    const isLoading = assignment.loading || exam.loading;
    const error = assignment.error || exam.error;
    const nearest = assignment.items.filter((item)=>!isPast(item.dueAt)).sort((first , second)=>new Date(first.dueAt).getTime() - new Date(second.dueAt).getTime())[0];

    useEffect(()=>{
        const requests = [dispatch(studentFetchAssignments({id:courseId , token})) , dispatch(studentFetchExams({id:courseId , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[courseId , token])

    function handleRetry(){
        dispatch(studentFetchAssignments({id:courseId , token}));
        dispatch(studentFetchExams({id:courseId , token}));
    }

    return(
        <div className="flex flex-col gap-[32px]">
            <div><h1>Course Work</h1><p className="mt-[4px]">The assignments and exams of this course. The nearest due date comes first.</p></div>
            {isLoading && <Loader kind="rows" count={3}></Loader>}
            {!isLoading && error!=='' && <FailNote message={`Your course work did not load: ${error}.`} onRetry={handleRetry}></FailNote>}
            {!isLoading && error==='' && assignment.items.length===0 && exam.items.length===0 && <EmptyState icon="fa-solid fa-file-pen" title="No Course Work Yet" text="Assignments and exams of this course show up here."><Button label="Open the lessons" variant="btn-line" onClick={()=>setSearchParams({})}></Button></EmptyState>}
            {!isLoading && assignment.items.length > 0 &&
                <div className="flex flex-col gap-[20px]">
                    <div className="flex flex-wrap items-center gap-[10px]"><h2 className="side-title">Assignments</h2><span className="count-pill">{countWord(assignment.items.length , 'assignment')}</span></div>
                    {[...assignment.items].sort((first , second)=>new Date(first.dueAt).getTime() - new Date(second.dueAt).getTime()).map((item)=>(
                        <div key={item.id} className="list-row">
                            <span className="icon-box"><i className="fa-solid fa-file-pen"></i></span>
                            <div className="list-body">
                                <div className="list-text">
                                    <p title={item.title} className="card-title line-clamp-2">{item.title}</p>
                                    {item.isRequired && <Badge label="Required" icon="fa-solid fa-flag" variant="badge-mustard"></Badge>}
                                    <WorkDue dueAt={item.dueAt} marks={item.maxMarks}></WorkDue>
                                </div>
                                <LinkButton to={`/assignments/${item.id}`} label={`Open ${item.title}`} variant={item.id===nearest?.id ? 'btn btn-main btn-named' : 'btn-line btn-line-main btn-named'}></LinkButton>
                            </div>
                        </div>
                    ))}
                </div>
            }
            {!isLoading && exam.items.length > 0 &&
                <div className="flex flex-col gap-[20px]">
                    <div className="flex flex-wrap items-center gap-[10px]"><h2 className="side-title">Exams</h2><span className="count-pill">{countWord(exam.items.length , 'exam')}</span></div>
                    {exam.items.map((item)=>(
                        <div key={item.id} className="list-row">
                            <span className="icon-box"><i className="fa-solid fa-stopwatch"></i></span>
                            <div className="list-body">
                                <div className="list-text">
                                    <p title={item.title} className="card-title line-clamp-2">{item.title}</p>
                                    <StudentStatusBadge status={examState(item)}></StudentStatusBadge>
                                    <p className="meta-line">
                                        <span><i className="fa-solid fa-circle-question meta-icon"></i> {countWord(item.questionCount , 'question')}</span>
                                        <span><i className="fa-solid fa-clock meta-icon"></i> {formatLength(item.timeLimitSeconds)}</span>
                                        <span><i className="fa-solid fa-bullseye meta-icon"></i> {item.passPercent}% to pass</span>
                                        {item.opensAt && <span><i className="fa-solid fa-calendar meta-icon"></i> Opens {formatDay(item.opensAt , true)}</span>}
                                        {item.closesAt && <span><i className="fa-solid fa-calendar-xmark meta-icon"></i> Closes {formatDay(item.closesAt , true)}</span>}
                                    </p>
                                </div>
                                <LinkButton to={`/exams/${item.id}?courseId=${courseId}`} label={`Open ${item.title}`} variant="btn-line btn-line-main btn-named"></LinkButton>
                            </div>
                        </div>
                    ))}
                </div>
            }
        </div>
    )
}

