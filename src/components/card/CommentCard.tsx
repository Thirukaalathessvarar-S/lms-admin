import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {likeComment} from '../../store/asyncThunk/commentThunk.ts'
import useAction from '../../hooks/UseAction.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {glue} from '../../utils/format.ts'
import {Avatar} from '../common/Avatar.tsx'
import {Button} from '../common/Button.tsx'
import {FailNote} from '../common/FailNote.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {AnswerThread} from './AnswerThread.tsx'
import {CommentBody} from './CommentBody.tsx'
import type {CommentCardProps} from '../../interfaces/types.ts'

export function CommentCard({comment , isOpen , isNext , draft , onDraft , onToggle , onAsk} : CommentCardProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {failText , failId , runAction} = useAction();
    const name = shortTitle(comment.body);
    const openLabel = draft.trim()!=='' ? `Finish answer: ${name}` : comment.isApproved ? `Show answers: ${name}` : `Answer: ${name}`;

    async function handleLike(){
        try{
            await dispatch(likeComment({id:comment.id , token})).unwrap();
            return '';
        }
        catch{
            return 'Your vote is not saved. Press found this useful to try again.';
        }
    }

    return(
        <div className="list-row">
            <Avatar name={comment.authorName}></Avatar>
            <div className="flex-1 flex flex-col items-start gap-[6px]">
                <CommentBody comment={comment} isWaiting={!comment.isApproved} isShort={!isOpen}></CommentBody>
                <div className="flex flex-wrap items-center gap-x-[20px] gap-y-[4px]">
                    <Button label={isOpen ? 'Close answers' : openLabel} icon={isOpen ? 'fa-solid fa-chevron-up' : 'fa-solid fa-comment'} variant={isNext && !isOpen ? 'btn' : 'btn-line'} onClick={onToggle}></Button>
                    <Button label={glue(`${comment.likesCount} found this useful`)} icon="fa-solid fa-thumbs-up" variant="tap-link" onClick={()=>runAction('like' , handleLike)}></Button>
                    <RowMenu title={`More for the question of ${comment.authorName}`} label="More for this question" actions={[{label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>onAsk('delete-comment' , comment.id)}]}></RowMenu>
                </div>
                {failId==='like' && <FailNote message={failText}></FailNote>}
                {isOpen && <AnswerThread comment={comment} draft={draft} onDraft={onDraft} onAsk={onAsk}></AnswerThread>}
            </div>
        </div>
    )
}
