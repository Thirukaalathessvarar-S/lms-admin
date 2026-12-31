import {useEffect} from 'react'
import {useParams , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchStudentNames} from '../store/asyncThunk/enrollmentThunk.ts'
import {fetchExam , findExamCourse} from '../store/asyncThunk/examThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {countWord , formatLength , glue} from '../utils/format.ts'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {Select} from '../components/common/Select.tsx'
import {Tabs} from '../components/common/Tabs.tsx'
import {CodeCheck} from './marking/CodeCheck.tsx'
import {ExamAttempts} from './marking/ExamAttempts.tsx'
import {ExamOverrides} from './marking/ExamOverrides.tsx'
import {ExamTimes} from './marking/ExamTimes.tsx'
import {MarkingHead} from './marking/MarkingHead.tsx'
import {PageFail} from './marking/PageFail.tsx'

export function ExamManage(){
    const {examId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , error} = useSelector((state:RootState)=>state.exam);
    const exam = detail?.id===examId ? detail : null;
    const courseId = searchParams.get('courseId') ?? '';
    const foundId = useSelector((state:RootState)=>state.exam.courseIds[examId]);
    const tabs = [{id:'attempts' , label:'Attempts' , icon:'fa-solid fa-clipboard-list'} , {id:'code' , label:'Code Answers' , icon:'fa-solid fa-code'} , ...(exam?.mode==='batch' ? [{id:'times' , label:'Batch Times' , icon:'fa-solid fa-calendar'}] : []) , {id:'extra' , label:'Extra Time' , icon:'fa-solid fa-stopwatch'}];
    const picked = searchParams.get('tab') ?? 'attempts';
    const tab = tabs.some((item)=>item.id===picked) ? picked : 'attempts';
    usePageTitle(`${exam?.title ?? 'Exam'} | Exam Answers`);

    useEffect(()=>{
        const request = dispatch(fetchExam({id:examId , token}));
        return ()=>{
            request.abort();
        };
    },[examId , token])

    // an exam does not say its course , a link without it looks the course up and keeps it in the address
    useEffect(()=>{
        if(courseId!==''){
            const request = dispatch(fetchStudentNames({id:courseId , token}));
            return ()=>{
                request.abort();
            };
        }
        const request = dispatch(findExamCourse({id:examId , token}));
        return ()=>{
            request.abort();
        };
    },[examId , courseId , token])

    useEffect(()=>{
        if(courseId==='' && foundId){
            const params = new URLSearchParams(searchParams);
            params.set('courseId' , foundId);
            setSearchParams(params , {replace:true});
        }
    },[courseId , foundId])

    function handleTab(id:string){
        setSearchParams(courseId==='' ? {tab:id} : {courseId , tab:id});
    }

    if(!exam && error!==''){
        return <PageFail title="Exam" reason={error} onRetry={()=>dispatch(fetchExam({id:examId , token}))}></PageFail>
    }
    if(!exam){
        return <div className="staff-page"><Loader kind="record"></Loader></div>
    }
    const needsCourse = (tab==='times' || tab==='extra') && courseId==='';
    return(
        <div className="staff-page lesson-page">
            <MarkingHead title={exam.title} links={courseId==='' ? [] : [{to:`/courses/${courseId}?tab=exams` , label:'Exams'}]} facts={[{icon:'fa-solid fa-circle-question' , text:glue(countWord(exam.questionCount , 'question'))} , {icon:'fa-solid fa-clock' , text:formatLength(exam.timeLimitSeconds)} , {icon:'fa-solid fa-award' , text:glue(`Pass at ${exam.passPercent}%`)}]}></MarkingHead>
            <div className="max-md:hidden"><Tabs items={tabs} activeId={tab} onPick={handleTab}></Tabs></div>
            <div className="hidden max-md:block"><Select key={tab} label={`Part of the exam, ${tabs.length} in all`} name="tab" options={tabs.map((item)=>({value:item.id , label:item.label}))} defaultValue={tab} onChange={handleTab}></Select></div>
            {tab==='attempts' && <ExamAttempts examId={examId}></ExamAttempts>}
            {tab==='code' && <CodeCheck kind="exam" id={examId}></CodeCheck>}
            {needsCourse && foundId===undefined && <Loader kind="list" count={2}></Loader>}
            {needsCourse && foundId==='' && <div className="flex flex-col items-start gap-[12px]"><p>The course of this exam was not found, and the times belong to it. Open the exam from its course.</p><LinkButton to="/courses" label="See your courses" variant="btn-line"></LinkButton></div>}
            {tab==='times' && courseId!=='' && <ExamTimes examId={examId} courseId={courseId}></ExamTimes>}
            {tab==='extra' && courseId!=='' && <ExamOverrides examId={examId}></ExamOverrides>}
        </div>
    )
}
