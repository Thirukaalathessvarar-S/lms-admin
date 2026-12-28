import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchExam} from '../../store/asyncThunk/examThunk.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {ExamForm} from './ExamForm.tsx'
import type {Exam , ExamEditorProps} from '../../interfaces/types.ts'

// reads the exam with its questions , the waiting changes lie on top of the live values
export function ExamEditor({courseId , examId , change , onClose} : ExamEditorProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , error} = useSelector((state:RootState)=>state.exam);
    const isLive = examId!=='' && !change?.isNew;

    useEffect(()=>{
        if(!isLive){
            return;
        }
        const request = dispatch(fetchExam({id:examId , token}));
        return ()=>{
            request.abort();
        };
    },[examId , isLive , token])

    if(examId===''){
        return <ExamForm courseId={courseId} exam={null} onClose={onClose}></ExamForm>
    }
    if(!isLive){
        return <ExamForm courseId={courseId} exam={{...change?.content , id:examId} as unknown as Exam} onClose={onClose}></ExamForm>
    }
    if(error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchExam({id:examId , token}))}></ErrorState>
    }
    if(detail?.id!==examId){
        return <Loader kind="panel"></Loader>
    }
    return <ExamForm courseId={courseId} exam={{...detail , ...change?.content}} onClose={onClose}></ExamForm>
}
