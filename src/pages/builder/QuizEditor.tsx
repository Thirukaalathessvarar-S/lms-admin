import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchQuiz} from '../../store/asyncThunk/quizThunk.ts'
import {EditorPage} from './EditorPage.tsx'
import {QuizForm} from './QuizForm.tsx'
import type {Quiz , QuizEditorProps} from '../../interfaces/types.ts'

// reads the quiz with its questions , the waiting changes lie on top of the live values
export function QuizEditor({course , lesson , quizId , change , onClose} : QuizEditorProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , error} = useSelector((state:RootState)=>state.quiz);
    const isLive = quizId!=='' && !change?.isNew;
    const live = isLive && detail?.id===quizId ? {...detail , ...change?.content} : null;
    const quiz = isLive ? live : quizId==='' ? null : {...change?.content , id:quizId} as unknown as Quiz;
    const title = quizId==='' ? 'New Quiz' : 'Edit Quiz';

    useEffect(()=>{
        if(!isLive){
            return;
        }
        const request = dispatch(fetchQuiz({id:quizId , token}));
        return ()=>{
            request.abort();
        };
    },[quizId , isLive , token])

    return(
        <EditorPage course={course} tab="quizzes" tabLabel="Quizzes" title={title} isLoading={isLive && !live && error===''} failText={isLive && !live && error!=='' ? 'The quiz did not load.' : ''} onRetry={()=>dispatch(fetchQuiz({id:quizId , token}))}>
            <QuizForm courseId={course.id} lesson={lesson} quiz={quiz} onClose={onClose}></QuizForm>
        </EditorPage>
    )
}
