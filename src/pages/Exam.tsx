import {useEffect , useState} from 'react'
import {useParams , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {studentFetchExam , fetchExamAttempt , fetchMyExamAttempts , studentFindExamCourse} from '../store/asyncThunk/examThunk.ts'
import {closeExam} from '../store/slice/student/studentExamSlice.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {ExamIntro} from './exam/ExamIntro.tsx'
import {ExamRun} from './exam/ExamRun.tsx'
import {ExamResult} from './exam/ExamResult.tsx'

export function Exam(){
    const {examId = ''} = useParams();
    const [searchParams] = useSearchParams();
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , attempt , attempts , error , courseId:foundId} = useSelector((state:RootState)=>state.studentExam);
    const [openError , setOpenError] = useState<string>('');
    const [openedAt] = useState<number>(()=>Date.now());
    const passedId = attempts.find((item)=>item.isPassed)?.id ?? '';
    const attemptId = searchParams.get('attempt') ?? passedId;     // a passed exam opens on its result
    const givenId = searchParams.get('courseId') ?? '';
    const courseId = givenId || foundId;
    const isReady = detail?.id===examId;
    usePageTitle(isReady ? detail.title : 'Exam');

    function loadExam(){
        return [dispatch(studentFetchExam({id:examId , token})) , dispatch(fetchMyExamAttempts({id:examId , token}))];
    }

    useEffect(()=>{
        dispatch(closeExam());
        const requests = loadExam();
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[examId , token])

    // the exam does not say its course , a link from an email has no course either
    useEffect(()=>{
        if(givenId!==''){
            return;
        }
        const request = dispatch(studentFindExamCourse({id:examId , token}));
        return ()=>{
            request.abort();
        };
    },[examId , givenId , token])

    // the home and emails point at one try
    useEffect(()=>{
        if(attemptId===''){
            return;
        }
        const request = dispatch(fetchExamAttempt({id:attemptId , token}));
        return ()=>{
            request.abort();
        };
    },[attemptId , examId , token])

    // a try whose time ran out while the page could not hand it in , reading it closes it
    const overdueId = attempts.find((item)=>item.status==='in_progress' && new Date(item.deadlineAt).getTime() <= openedAt)?.id ?? '';

    useEffect(()=>{
        if(overdueId==='' || attempt?.status==='in_progress'){
            return;
        }
        closeOverdue(overdueId);
    },[overdueId])

    async function closeOverdue(id:string){
        await dispatch(fetchExamAttempt({id , token}));
        dispatch(fetchMyExamAttempts({id:examId , token}));
    }

    async function handleOpen(id:string){
        setOpenError('');
        try{
            await dispatch(fetchExamAttempt({id , token})).unwrap();
            window.scrollTo(0 , 0);
        }
        catch(err){
            setOpenError(`This try did not open: ${typeof err==='string' ? err : 'check your connection'}.`);
        }
    }

    if(!isReady && error!==''){
        return <ErrorState message={error} onRetry={loadExam}><LinkButton to="/my-courses" label="Back to My Courses" variant="btn-line"></LinkButton></ErrorState>
    }
    if(!isReady || (attemptId!=='' && !attempt && error==='')){
        return <Loader kind="page"></Loader>
    }
    if(attempt?.status==='in_progress' && attempt.questions){
        return <ExamRun key={attempt.id} attempt={attempt}></ExamRun>
    }
    if(attempt){
        return <ExamResult exam={detail} attempt={attempt} courseId={courseId} openError={openError} onOpen={handleOpen}></ExamResult>
    }
    return <ExamIntro exam={detail} courseId={courseId} openError={openError || (attemptId!=='' && error!=='' ? 'The try from your link did not open.' : '')} onOpen={handleOpen}></ExamIntro>
}
