import {useEffect} from 'react'
import {useParams , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchStudentNames} from '../store/asyncThunk/enrollmentThunk.ts'
import {fetchLesson} from '../store/asyncThunk/lessonThunk.ts'
import {fetchQuiz} from '../store/asyncThunk/quizThunk.ts'
import useListPlace from '../hooks/UseListPlace.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {glue} from '../utils/format.ts'
import {Loader} from '../components/common/Loader.tsx'
import {Tabs} from '../components/common/Tabs.tsx'
import {CodeCheck} from './marking/CodeCheck.tsx'
import {MarkingHead} from './marking/MarkingHead.tsx'
import {PageFail} from './marking/PageFail.tsx'
import {QuizAttempts} from './marking/QuizAttempts.tsx'

const places = [{name:'tab' , values:['attempts' , 'code']}];

export function QuizReview(){
    const {quizId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [ , setSearchParams] = useSearchParams();
    const {readPlace} = useListPlace(places);
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , error} = useSelector((state:RootState)=>state.quiz);
    const lesson = useSelector((state:RootState)=>state.lesson.detail);
    const quiz = detail?.id===quizId ? detail : null;
    const lessonId = quiz?.lessonId ?? '';
    const courseId = lesson?.id===lessonId ? lesson.courseId : '';
    const tab = readPlace('tab') || 'attempts';
    usePageTitle(`${quiz?.title ?? 'Quiz'} | Quiz Answers`);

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
        return <PageFail title="Quiz" reason={error} onRetry={()=>dispatch(fetchQuiz({id:quizId , token}))}></PageFail>
    }
    if(!quiz){
        return <div className="staff-page"><Loader kind="record"></Loader></div>
    }
    return(
        <div className="staff-page lesson-page">
            <MarkingHead title={quiz.title} links={courseId==='' ? [] : [{to:`/courses/${courseId}?tab=quizzes&lesson=${lessonId}` , label:'Quizzes'}]} facts={[...(lesson?.id===lessonId ? [{icon:'fa-solid fa-circle-play' , text:lesson.title}] : []) , {icon:'fa-solid fa-award' , text:glue(`Pass at ${quiz.passPercent}%`)}]}></MarkingHead>
            <Tabs items={[{id:'attempts' , label:'Attempts' , icon:'fa-solid fa-clipboard-list'} , {id:'code' , label:'Code Answers' , icon:'fa-solid fa-code'}]} activeId={tab} onPick={(id)=>setSearchParams({tab:id})}></Tabs>
            {tab==='attempts' ? <QuizAttempts quizId={quizId}></QuizAttempts> : <CodeCheck kind="quiz" id={quizId}></CodeCheck>}
        </div>
    )
}
