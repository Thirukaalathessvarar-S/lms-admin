import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchExam} from '../../store/asyncThunk/examThunk.ts'
import {EditorPage} from './EditorPage.tsx'
import {ExamForm} from './ExamForm.tsx'
import type {Exam , ExamEditorProps} from '../../interfaces/types.ts'

// reads the exam with its questions , the waiting changes lie on top of the live values
export function ExamEditor({course , examId , change , onClose} : ExamEditorProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , error} = useSelector((state:RootState)=>state.exam);
    const isLive = examId!=='' && !change?.isNew;
    const live = isLive && detail?.id===examId ? {...detail , ...change?.content} : null;
    const exam = isLive ? live : examId==='' ? null : {...change?.content , id:examId} as unknown as Exam;
    const title = examId==='' ? 'New Exam' : 'Edit Exam';

    useEffect(()=>{
        if(!isLive){
            return;
        }
        const request = dispatch(fetchExam({id:examId , token}));
        return ()=>{
            request.abort();
        };
    },[examId , isLive , token])

    return(
        <EditorPage course={course} tab="exams" tabLabel="Exams" title={title} isLoading={isLive && !live && error===''} failText={isLive && !live && error!=='' ? 'The exam did not load.' : ''} onRetry={()=>dispatch(fetchExam({id:examId , token}))}>
            <ExamForm courseId={course.id} exam={exam} onClose={onClose}></ExamForm>
        </EditorPage>
    )
}
