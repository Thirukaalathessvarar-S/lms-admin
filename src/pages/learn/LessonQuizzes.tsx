import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {studentFetchQuizzes} from '../../store/asyncThunk/quizThunk.ts'
import {countWord , formatLength} from '../../utils/format.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {fetchLessonQuizzes} from '../../store/asyncThunk/enrollmentThunk.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {WorkRow} from '../../components/card/WorkRow.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Button} from '../../components/common/Button.tsx'
import type {StudentLessonProps , StudentQuiz , WorkRowItem} from '../../interfaces/types.ts'

export function LessonQuizzes({lesson} : StudentLessonProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error} = useSelector((state:RootState)=>state.studentQuiz);
    const courseId = lesson.courseId ?? '';
    const states = useSelector((state:RootState)=>state.studentEnrollment.quizzes);
    const [,setSearchParams] = useSearchParams();
    const hasRequired = items.some((quiz)=>quiz.isRequired);

    useEffect(()=>{
        const requests = [dispatch(studentFetchQuizzes({id:lesson.id , token})) , dispatch(fetchLessonQuizzes({courseId , lessonIds:[lesson.id] , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[lesson.id , token])

    function rowOf(quiz:StudentQuiz): WorkRowItem{
        const work = states.find((item)=>item.id===quiz.id);
        const verbs : {[step:string]:string} = {in_progress:'Continue:' , failed:'Try again:' , passed:'See result:'};
        return {
            id:quiz.id,
            icon:quiz.type==='practice' ? 'fa-solid fa-dumbbell' : 'fa-solid fa-circle-question',
            title:quiz.title,
            state:work?.step ?? 'open',
            isRequired:quiz.isRequired,
            note:work && work.text!=='' ? `Your best score is ${work.text}` : '',
            facts:[
                {icon:'fa-solid fa-tag' , text:quiz.type==='practice' ? 'Practice' : 'Quiz'},
                {icon:'fa-solid fa-bullseye' , text:`${quiz.passPercent}%\u00a0to\u00a0pass`},
                {icon:'fa-solid fa-clock' , text:quiz.timeLimitSeconds ? formatLength(quiz.timeLimitSeconds) : 'No time limit'}
            ],
            label:`${verbs[work?.step ?? ''] ?? 'Start'} ${shortTitle(quiz.title)}`,
            to:`/quizzes/${quiz.id}`
        };
    }

    if(loading){
        return <Loader kind="rows" count={2}></Loader>
    }
    if(error!==''){
        return <FailNote message={`The quizzes did not load: ${error}.`} onRetry={()=>dispatch(studentFetchQuizzes({id:lesson.id , token}))}></FailNote>
    }
    if(items.length===0){
        return <EmptyState icon="fa-solid fa-circle-question" title="No Quiz on This Lesson" text="Quizzes show here when your teacher adds one."><Button label="Open Course Work" variant="btn-line" onClick={()=>setSearchParams({panel:'work'})}></Button></EmptyState>
    }
    return(
        <div className="flex flex-col gap-[20px]">
            <p className="small-text">{countWord(items.length , 'quiz')} on this lesson.{hasRequired && ' Pass the required one to finish the lesson.'}</p>
            {items.map((quiz)=><WorkRow key={quiz.id} row={rowOf(quiz)} isMain={false}></WorkRow>)}
        </div>
    )
}
