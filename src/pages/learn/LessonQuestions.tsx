import {useEffect , useRef , useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {addComment , studentFetchComments} from '../../store/asyncThunk/commentThunk.ts'
import {commentSchema} from '../../validation/courseSchema.ts'
import {StudentCommentCard} from '../../components/card/StudentCommentCard.tsx'
import {Input} from '../../components/common/Input.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {countWord} from '../../utils/format.ts'
import type {StudentLessonProps} from '../../interfaces/types.ts'

export function LessonQuestions({lesson} : StudentLessonProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error , saving} = useSelector((state:RootState)=>state.studentComment);
    const [openId , setOpenId] = useState<string>('');
    const [bodyError , setBodyError] = useState<string>('');
    const formRef = useRef<HTMLFormElement | null>(null);

    useEffect(()=>{
        const request = dispatch(studentFetchComments({id:lesson.id , token}));
        return ()=>{
            request.abort();
        };
    },[lesson.id , token])

    async function handleAsk(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const body = await commentSchema.validate(form.get('body'));
            setBodyError('');
            await dispatch(addComment({lessonId:lesson.id , body , token})).unwrap();
            formRef.current?.reset();
            toast.success('question sent to your teacher');
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setBodyError(err.message);
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not send the question');
        }
    }

    return(
        <div className="flex flex-col gap-[24px]">
            <form ref={formRef} noValidate onSubmit={(event)=>{event.preventDefault();handleAsk(event.currentTarget)}} className="flex flex-col gap-[12px]">
                <p className="small-text">Ask what is not clear yet. The answer shows under your question.</p>
                <Input label="Question" name="body" placeholder="Write your question" isRequired={true} isTextarea={true} error={bodyError} onChange={()=>setBodyError('')}></Input>
                <div className="flex justify-end"><Button label="Ask the teacher" type="submit" icon="fa-solid fa-paper-plane" variant="btn-line" isLoading={saving && openId===''}></Button></div>
            </form>
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <FailNote message={`The questions did not load: ${error}.`} onRetry={()=>dispatch(studentFetchComments({id:lesson.id , token}))}></FailNote>}
            {!loading && error==='' && items.length > 0 && <div className="flex flex-wrap items-center gap-[10px]"><h2 className="side-title">Asked on This Lesson</h2><span className="count-pill">{countWord(items.length , 'question')}</span></div>}
            {!loading && error==='' && items.length===0 && <EmptyState icon="fa-solid fa-comments" title="No Questions Yet" text="Ask the first question of this lesson."><Button label="Write the first question" variant="btn-line" onClick={()=>formRef.current?.querySelector('textarea')?.focus()}></Button></EmptyState>}
            {!loading && items.map((comment)=><StudentCommentCard key={comment.id} comment={comment} isOpen={openId===comment.id} onToggle={()=>setOpenId(openId===comment.id ? '' : comment.id)}></StudentCommentCard>)}
        </div>
    )
}
