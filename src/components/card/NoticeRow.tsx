import {noticeIcons , otherNotice} from '../../constants/noticeIcons.ts'
import {formatDateTime , readableDates , timeAgo} from '../../utils/format.ts'
import {Button} from '../common/Button.tsx'
import type {NoticeRowProps} from '../../interfaces/types.ts'

// the whole row is the button , a read notice without a link has nothing to open
export function NoticeRow({title , body , event , createdAt , isNew , hasLink , onOpen} : NoticeRowProps){
    const {icon , variant} = noticeIcons[event] ?? noticeIcons[event.split('.').pop() ?? ''] ?? otherNotice;
    const content = (
        <>
            <span className={variant}><i className={icon}></i></span>
            <span className="notice-text">
                <span className="flex items-center gap-[8px]"><span className="card-title">{title}</span>{isNew && <span title="New" className="notice-dot"></span>}</span>
                <span className="small-text wrap-anywhere">{readableDates(body)}</span>
            </span>
            <span className="notice-time"><span className="eyebrow">{timeAgo(createdAt)}</span><span className="small-text">{formatDateTime(createdAt)}</span></span>
        </>
    );

    if(!isNew && !hasLink){
        return <div className="notice-row">{content}</div>
    }
    return <Button label="" title={hasLink ? 'Open' : 'Mark as read'} variant="notice-row notice-row-link" onClick={onOpen}>{content}</Button>
}
