import {useEffect} from 'react'
import {useParams , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchStudentNames} from '../store/asyncThunk/enrollmentThunk.ts'
import {fetchExam , findExamCourse} from '../store/asyncThunk/examThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {countWord , formatLength} from '../utils/format.ts'
import {PageHead} from '../components/common/PageHead.tsx'
import {Tabs} from '../components/common/Tabs.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {CodeCheck} from './marking/CodeCheck.tsx'
import {ExamAttempts} from './marking/ExamAttempts.tsx'
import {ExamOverrides} from './marking/ExamOverrides.tsx'
import {ExamTimes} from './marking/ExamTimes.tsx'

export function ExamManage(){
    const {examId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , error} = useSelector((state:RootState)=>state.exam);
    const exam = detail?.id===examId ? detail : null;
    const courseId = searchParams.get('courseId') ?? '';
    const tabs = [{id:'attempts' , label:'Attempts' , icon:'fa-solid fa-clipboard-list'} , {id:'code' , label:'Code check' , icon:'fa-solid fa-code'} , ...(exam?.mode==='batch' ? [{id:'times' , label:'Batch times' , icon:'fa-solid fa-calendar'}] : []) , {id:'extra' , label:'Extra time' , icon:'fa-solid fa-stopwatch'}];
    const picked = searchParams.get('tab') ?? 'attempts';
    const tab = tabs.some((item)=>item.id===picked) ? picked : 'attempts';
    usePageTitle(exam?.title ?? 'Exam');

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

    const foundId = useSelector((state:RootState)=>state.exam.courseIds[examId]) ?? '';
    useEffect(()=>{
        if(courseId==='' && foundId!==''){
            const params = new URLSearchParams(searchParams);
            params.set('courseId' , foundId);
            setSearchParams(params , {replace:true});
        }
    },[courseId , foundId])

    function handleTab(id:string){
        setSearchParams(courseId==='' ? {tab:id} : {courseId , tab:id});
    }

    if(!exam && error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchExam({id:examId , token}))}></ErrorState>
    }
    if(!exam){
        return <Loader kind="panel"></Loader>
    }
    return(
        <div className="flex flex-col gap-[28px]">
            <PageHead title={exam.title} text={`${countWord(exam.questionCount , 'question')} · ${formatLength(exam.timeLimitSeconds)} · pass at ${exam.passPercent}%`} links={[{to:'/courses' , label:'Courses'} , ...(courseId==='' ? [] : [{to:`/courses/${courseId}?tab=exams` , label:'Exams'}])]}></PageHead>
            <Tabs items={tabs} activeId={tab} onPick={handleTab}></Tabs>
            {tab==='attempts' && <ExamAttempts examId={examId}></ExamAttempts>}
            {tab==='code' && <CodeCheck kind="exam" id={examId}></CodeCheck>}
            {(tab==='times' || tab==='extra') && courseId==='' && <p>Open this exam from its course to change times.</p>}
            {tab==='times' && courseId!=='' && <ExamTimes examId={examId} courseId={courseId}></ExamTimes>}
            {tab==='extra' && courseId!=='' && <ExamOverrides examId={examId}></ExamOverrides>}
        </div>
    )
}
