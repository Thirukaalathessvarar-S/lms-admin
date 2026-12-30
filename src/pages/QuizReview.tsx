import {useEffect} from 'react'
import {useParams , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchStudentNames} from '../store/asyncThunk/enrollmentThunk.ts'
import {fetchLesson} from '../store/asyncThunk/lessonThunk.ts'
import {fetchQuiz} from '../store/asyncThunk/quizThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {PageHead} from '../components/common/PageHead.tsx'
import {Tabs} from '../components/common/Tabs.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {CodeCheck} from './marking/CodeCheck.tsx'
import {QuizAttempts} from './marking/QuizAttempts.tsx'

export function QuizReview(){
    const {quizId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , error} = useSelector((state:RootState)=>state.quiz);
    const lesson = useSelector((state:RootState)=>state.lesson.detail);
    const quiz = detail?.id===quizId ? detail : null;
    const lessonId = quiz?.lessonId ?? '';
    const courseId = lesson?.id===lessonId ? lesson.courseId : '';
    const tab = searchParams.get('tab')==='code' ? 'code' : 'attempts';
    usePageTitle(quiz?.title ?? 'Quiz');

    useEffect(()=>{
        const request = dispatch(fetchQuiz({id:quizId , token}));
        return ()=>{
            request.abort();
        };
    },[quizId , token])

    // the quiz knows its lesson , the lesson its course , the course the names
    useEffect(()=>{
        if(lessonId===''){
            return;
        }
        const request = dispatch(fetchLesson({id:lessonId , token}));
        return ()=>{
            request.abort();
        };
    },[lessonId , token])

    useEffect(()=>{
        if(courseId===''){
            return;
        }
        const request = dispatch(fetchStudentNames({id:courseId , token}));
        return ()=>{
            request.abort();
        };
    },[courseId , token])

    if(!quiz && error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchQuiz({id:quizId , token}))}></ErrorState>
    }
    if(!quiz){
        return <Loader kind="panel"></Loader>
    }
    return(
        <div className="flex flex-col gap-[28px]">
            <PageHead title={quiz.title} text={`${lesson?.id===lessonId ? `${lesson.title} · ` : ''}pass at ${quiz.passPercent}%`} links={[{to:'/courses' , label:'Courses'} , ...(courseId==='' ? [] : [{to:`/courses/${courseId}?tab=quizzes` , label:'Quizzes'}])]}></PageHead>
            <Tabs items={[{id:'attempts' , label:'Attempts' , icon:'fa-solid fa-clipboard-list'} , {id:'code' , label:'Code answers' , icon:'fa-solid fa-code'}]} activeId={tab} onPick={(id)=>setSearchParams({tab:id})}></Tabs>
            {tab==='attempts' ? <QuizAttempts quizId={quizId}></QuizAttempts> : <CodeCheck kind="quiz" id={quizId}></CodeCheck>}
        </div>
    )
}
