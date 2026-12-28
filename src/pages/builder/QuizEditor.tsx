import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchQuiz} from '../../store/asyncThunk/quizThunk.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {QuizForm} from './QuizForm.tsx'
import type {Quiz , QuizEditorProps} from '../../interfaces/types.ts'

// reads the quiz with its questions , the waiting changes lie on top of the live values
export function QuizEditor({courseId , lesson , quizId , change , onClose} : QuizEditorProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , error} = useSelector((state:RootState)=>state.quiz);
    const isLive = quizId!=='' && !change?.isNew;

    useEffect(()=>{
        if(!isLive){
            return;
        }
        const request = dispatch(fetchQuiz({id:quizId , token}));
        return ()=>{
            request.abort();
        };
    },[quizId , isLive , token])

    if(quizId===''){
        return <QuizForm courseId={courseId} lesson={lesson} quiz={null} onClose={onClose}></QuizForm>
    }
    if(!isLive){
        return <QuizForm courseId={courseId} lesson={lesson} quiz={{...change?.content , id:quizId} as unknown as Quiz} onClose={onClose}></QuizForm>
    }
    if(error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchQuiz({id:quizId , token}))}></ErrorState>
    }
    if(detail?.id!==quizId){
        return <Loader kind="panel"></Loader>
    }
    return <QuizForm courseId={courseId} lesson={lesson} quiz={{...detail , ...change?.content}} onClose={onClose}></QuizForm>
}
