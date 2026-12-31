import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {studentFetchQuizzes} from '../../store/asyncThunk/quizThunk.ts'
import {countWord , formatLength} from '../../utils/format.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {Badge} from '../../components/common/Badge.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Button} from '../../components/common/Button.tsx'
import type {StudentLessonProps} from '../../interfaces/types.ts'

export function LessonQuizzes({lesson} : StudentLessonProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error} = useSelector((state:RootState)=>state.studentQuiz);
    const [,setSearchParams] = useSearchParams();
    const hasRequired = items.some((quiz)=>quiz.isRequired);

    useEffect(()=>{
        const request = dispatch(studentFetchQuizzes({id:lesson.id , token}));
        return ()=>{
            request.abort();
        };
    },[lesson.id , token])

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
            {items.map((quiz)=>(
                <div key={quiz.id} className="list-row">
                    <span className="icon-box"><i className={quiz.type==='practice' ? 'fa-solid fa-dumbbell' : 'fa-solid fa-circle-question'}></i></span>
                    <div className="list-body">
                        <div className="list-text">
                            <p title={quiz.title} className="card-title line-clamp-2">{quiz.title}</p>
                            {quiz.isRequired && <Badge label="Required" icon="fa-solid fa-flag" variant="badge-mustard"></Badge>}
                            <p className="meta-line">
                                <span><i className="fa-solid fa-tag meta-icon"></i> {quiz.type==='practice' ? 'Practice' : 'Quiz'}</span>
                                <span><i className="fa-solid fa-bullseye meta-icon"></i> {quiz.passPercent}% to pass</span>
                                <span><i className="fa-solid fa-clock meta-icon"></i> {quiz.timeLimitSeconds ? formatLength(quiz.timeLimitSeconds) : 'No time limit'}</span>
                            </p>
                        </div>
                        <LinkButton to={`/quizzes/${quiz.id}`} label={`Open ${quiz.title}`} variant="btn-line btn-named"></LinkButton>
                    </div>
                </div>
            ))}
        </div>
    )
}
