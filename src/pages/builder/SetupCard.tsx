import {useEffect} from 'react'
import {Link} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchExams} from '../../store/asyncThunk/examThunk.ts'
import {ProgressBar} from '../../components/common/ProgressBar.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

export function SetupCard({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const exams = useSelector((state:RootState)=>state.exam.items);
    const steps = [
        {label:'Title and description' , isDone:true , to:''},
        {label:'First video lesson' , isDone:lessons.some((lesson)=>lesson.type==='video') , to:`/courses/${course.id}/lessons/new`},
        {label:'A free preview lesson' , isDone:lessons.some((lesson)=>lesson.isFreePreview) , to:''},
        {label:'Cover picture' , isDone:!!course.thumbnailUrl , to:''},
        {label:'An exam, for the certificate' , isDone:exams.length > 0 , to:`/courses/${course.id}?tab=exams`}
    ];

    useEffect(()=>{
        const request = dispatch(fetchExams({id:course.id , token}));
        return ()=>{
            request.abort();
        };
    },[course.id , token])

    return(
        <aside className="fact-panel w-[30%] max-lg:w-[100%]">
            <h3>Course Setup</h3>
            <ProgressBar percent={steps.filter((step)=>step.isDone).length / steps.length * 100}></ProgressBar>
            {steps.map((step)=>(
                <p key={step.label} className="flex items-start gap-[10px]">
                    <i className={step.isDone ? 'fa-solid fa-circle-check mt-[4px]' : 'fa-regular fa-circle mt-[4px]'}></i>
                    {!step.isDone && step.to!=='' ? <Link to={step.to} className="link">{step.label}</Link> : <span>{step.label}</span>}
                </p>
            ))}
            <p className="small-text">Only the video lesson is a must. The rest helps students choose you.</p>
        </aside>
    )
}
