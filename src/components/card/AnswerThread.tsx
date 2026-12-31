import {useEffect , useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {addComment , fetchReplies} from '../../store/asyncThunk/commentThunk.ts'
import {commentSchema} from '../../validation/courseSchema.ts'
import useAction from '../../hooks/UseAction.ts'
import {failLine} from '../../utils/failLine.ts'
import {Avatar} from '../common/Avatar.tsx'
import {Button} from '../common/Button.tsx'
import {FailNote} from '../common/FailNote.tsx'
import {Input} from '../common/Input.tsx'
import {Loader} from '../common/Loader.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {CommentBody} from './CommentBody.tsx'
import type {AnswerThreadProps , Comment , MenuAction} from '../../interfaces/types.ts'

// the answers under one question , and the field for the next one
export function AnswerThread({comment , draft , onDraft , onAsk} : AnswerThreadProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {replies , repliesLoading , repliesError} = useSelector((state:RootState)=>state.comment);
    const {busyId , failText , failId , runAction} = useAction();
    const [bodyError , setBodyError] = useState<string>('');
    const [sentCount , setSentCount] = useState<number>(0);      // an empty field after each answer
    const token = accessToken ?? '';
    const shown = replies.filter((reply)=>reply.parentId===comment.id);

    useEffect(()=>{
        const request = dispatch(fetchReplies({id:comment.id , token}));
        return ()=>{
            request.abort();
        };
    },[comment.id , token])

    async function sendAnswer(){
        try{
            const body = await commentSchema.validate(draft);
            await dispatch(addComment({lessonId:comment.lessonId , parentId:comment.id , body , token})).unwrap();
            onDraft('');
            setSentCount((prev)=>prev + 1);
            toast.success('answer sent');
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setBodyError(err.message.replace('Question' , 'Your answer'));
                return '';
            }
            return failLine('The answer is not sent' , err , 'Send answer');
        }
    }

    function actionsOf(reply:Comment){
        const actions: MenuAction[] = reply.authorId===user?.id ? [{label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>onAsk('edit-comment' , reply.id)}] : [];
        return [...actions , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>onAsk('delete-comment' , reply.id)}];
    }

    return(
        <div className="w-[100%] flex flex-col gap-[18px] pt-[10px]">
            {repliesLoading && <Loader kind="list" count={1}></Loader>}
            {!repliesLoading && repliesError!=='' && <FailNote message="The answers did not load." onRetry={()=>dispatch(fetchReplies({id:comment.id , token}))}></FailNote>}
            {!repliesLoading && repliesError==='' && shown.length===0 && <p className="small-text">No answer yet. The class sees the question once you send one.</p>}
            {!repliesLoading && shown.map((reply , index)=>(
                <div key={reply.id} className="list-row">
                    <Avatar name={reply.authorName}></Avatar>
                    <div className="flex-1 flex flex-col items-start gap-[4px]">
                        <CommentBody comment={reply}></CommentBody>
                        <RowMenu title={`More for the answer of ${reply.authorName}`} label={`More for answer ${index + 1}`} actions={actionsOf(reply)}></RowMenu>
                    </div>
                </div>
            ))}
            <form noValidate onSubmit={(event)=>{event.preventDefault();runAction('send' , sendAnswer)}} className="flex flex-col gap-[12px]">
                <Input key={sentCount} label="Your answer" name={`answer-${comment.id}`} defaultValue={draft} isRequired={true} isTextarea={true} isDisabled={busyId==='send'} error={bodyError} onChange={(text)=>{onDraft(text);setBodyError('')}}></Input>
                {failId==='send' && <FailNote message={failText}></FailNote>}
                <div className="flex justify-end"><Button label="Send answer" type="submit" isLoading={busyId==='send'}></Button></div>
            </form>
        </div>
    )
}
