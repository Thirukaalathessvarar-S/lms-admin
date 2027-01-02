import {formatDateTime} from '../../utils/format.ts'
import {Badge} from '../common/Badge.tsx'
import type {CommentBodyProps} from '../../interfaces/types.ts'

// who wrote a question or an answer , when , and the text
export function CommentBody({comment , isWaiting , isShort} : CommentBodyProps){
    return(
        <>
            <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[4px]">
                <span className="card-title">{comment.authorName}</span>
                {comment.authorRole!=='student' && <Badge label="Teacher" icon="fa-solid fa-chalkboard-user" variant="badge-slate"></Badge>}
                {isWaiting && <Badge label="Waiting for your answer" icon="fa-solid fa-hourglass-half" variant="badge-mustard"></Badge>}
                <span className="small-text">{formatDateTime(comment.createdAt)}{comment.isEdited && ', edited'}</span>
            </div>
            <p className={`wrap-anywhere whitespace-pre-line ${isShort ? 'max-sm:line-clamp-2' : ''}`}>{comment.body}</p>
        </>
    )
}
