import {useEffect , useRef , useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {addComment , studentFetchReplies , likeComment} from '../../store/asyncThunk/commentThunk.ts'
import {commentSchema} from '../../validation/courseSchema.ts'
import {StudentCommentBody} from './StudentCommentBody.tsx'
import {Input} from '../common/Input.tsx'
import {Button} from '../common/Button.tsx'
import {Badge} from '../common/Badge.tsx'
import {Loader} from '../common/Loader.tsx'
import {FailNote} from '../common/FailNote.tsx'
import type {StudentCommentCardProps} from '../../interfaces/types.ts'

export function StudentCommentCard({comment , isOpen , onToggle} : StudentCommentCardProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {replies , repliesLoading , repliesError , saving} = useSelector((state:RootState)=>state.studentComment);
    const [bodyError , setBodyError] = useState<string>('');
    const formRef = useRef<HTMLFormElement | null>(null);
    const token = accessToken ?? '';
    const isMine = comment.authorId===user?.id;
    const shownReplies = replies.filter((reply)=>reply.parentId===comment.id);

    useEffect(()=>{
        if(!isOpen){
            return;
        }
        const request = dispatch(studentFetchReplies({id:comment.id , token}));
        return ()=>{
            request.abort();
        };
    },[isOpen , comment.id , token])

    async function handleLike(){
        try{
            await dispatch(likeComment({id:comment.id , token})).unwrap();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not save the like');
        }
    }

    async function handleReply(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const body = await commentSchema.validate(form.get('reply'));
            setBodyError('');
            await dispatch(addComment({lessonId:comment.lessonId , parentId:comment.id , body , token})).unwrap();
            formRef.current?.reset();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setBodyError(err.message.replace('Question' , 'Reply'));
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not send the reply');
        }
    }

    return(
        <div className="flex flex-col gap-[10px]">
            <StudentCommentBody comment={comment}></StudentCommentBody>
            <div className="flex flex-wrap items-center gap-[16px] pl-[58px]">
                {comment.isApproved ? <Button label={`${isOpen ? 'Hide' : 'Show'} answers to ${comment.authorName}`} icon="fa-solid fa-comment" variant="tap-link" onClick={onToggle}></Button> : <Badge label="Waiting for the teacher" icon="fa-solid fa-hourglass-half" variant="badge-mustard"></Badge>}
                <Button label={`${comment.likesCount}\u00a0found this useful`} icon="fa-solid fa-thumbs-up" title="Useful" variant="tap-link" onClick={handleLike}></Button>
            </div>
            {isOpen &&
                <div className="flex flex-col gap-[16px] pl-[56px] max-sm:pl-[20px]">
                    {repliesLoading && <Loader kind="rows" count={1}></Loader>}
                    {!repliesLoading && repliesError!=='' && <FailNote message={`The answers did not load: ${repliesError}.`} onRetry={()=>dispatch(studentFetchReplies({id:comment.id , token}))}></FailNote>}
                    {!repliesLoading && repliesError==='' && shownReplies.length===0 && <p className="small-text">No answer yet. Your teacher answers here.</p>}
                    {!repliesLoading && shownReplies.map((reply)=><StudentCommentBody key={reply.id} comment={reply}></StudentCommentBody>)}
                    {isMine &&
                        <form ref={formRef} noValidate onSubmit={(event)=>{event.preventDefault();handleReply(event.currentTarget)}} className="flex flex-col gap-[10px]">
                            <Input label="Reply" name="reply" isRequired={true} isTextarea={true} error={bodyError} onChange={()=>setBodyError('')}></Input>
                            <div className="flex justify-end"><Button label="Send reply" type="submit" variant="btn-line" isLoading={saving}></Button></div>
                        </form>
                    }
                </div>
            }
        </div>
    )
}
