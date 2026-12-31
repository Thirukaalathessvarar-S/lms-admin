import {useEffect} from 'react'
import {Link , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchExams} from '../../store/asyncThunk/examThunk.ts'
import {FailNote} from '../../components/common/FailNote.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Meter} from '../../components/common/Meter.tsx'
import type {CourseProps} from '../../interfaces/types.ts'

export function SetupCard({course} : CourseProps){
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const {items:exams , listId , loading , error} = useSelector((state:RootState)=>state.exam);
    const isCounting = error==='' && (loading || listId!==course.id);
    const coverParams = new URLSearchParams(searchParams);
    coverParams.set('ask' , 'edit-course');
    const steps = [
        {label:'Title and description' , isDone:true , to:'' , help:''},
        {label:'First video lesson' , isDone:lessons.some((lesson)=>lesson.type==='video') , to:'' , help:'Press Add lesson on this page'},
        {label:'A free preview lesson' , isDone:lessons.some((lesson)=>lesson.isFreePreview) , to:'' , help:'Switch it on in any lesson'},
        {label:'Cover picture' , isDone:!!course.thumbnailUrl , to:`/courses/${course.id}?${coverParams}` , help:''},
        {label:'An exam, for the certificate' , isDone:exams.length > 0 , to:`/courses/${course.id}?tab=exams` , help:''}
    ];
    const doneCount = steps.filter((step)=>step.isDone).length;

    useEffect(()=>{
        const request = dispatch(fetchExams({id:course.id , token}));
        return ()=>{
            request.abort();
        };
    },[course.id , token])

    return(
        <aside className="flex flex-col gap-[12px]">
            <h2>Course Setup</h2>
            {error!=='' && <FailNote message="The exams did not load, so the setup cannot be counted." onRetry={()=>dispatch(fetchExams({id:course.id , token}))}></FailNote>}
            {isCounting && <Loader kind="form" count={3}></Loader>}
            {!isCounting && error==='' && <><p className="small-text">{doneCount===steps.length ? 'Everything is in place.' : `${doneCount} of ${steps.length} done. Only the video lesson is a must, the rest helps students choose you.`}</p>
            <Meter percent={doneCount / steps.length * 100}></Meter>
            <ul className="flex flex-col">
                {steps.map((step)=>(
                    <li key={step.label} className="setup-step">
                        <i className={step.isDone ? 'fa-solid fa-circle-check setup-done' : 'fa-regular fa-circle'}></i>
                        {!step.isDone && step.to!=='' ? <Link to={step.to} state={{isAsk:true}} className="tap-link">Add: {step.label.toLowerCase()}</Link> : <span>{step.label}{!step.isDone && <span className="block small-text">{step.help}</span>}</span>}
                    </li>
                ))}
            </ul></>}
        </aside>
    )
}
