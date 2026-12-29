import type {NoticeIcon} from '../interfaces/types.ts'

const good: NoticeIcon = {icon:'fa-solid fa-check' , variant:'notice-icon notice-icon-good'};
const bad: NoticeIcon = {icon:'fa-solid fa-xmark' , variant:'notice-icon notice-icon-bad'};
const waiting: NoticeIcon = {icon:'fa-regular fa-clock' , variant:'notice-icon'};
const message: NoticeIcon = {icon:'fa-solid fa-comment' , variant:'notice-icon'};

export const otherNotice: NoticeIcon = {icon:'fa-solid fa-bell' , variant:'notice-icon'};

// a whole event name , or the word after its dot
export const noticeIcons: {[event:string]:NoticeIcon} = {
    'penalty.removed':good,
    'announcement.sent':{icon:'fa-solid fa-bullhorn' , variant:'notice-icon'},
    'comment.asked':message,
    'comment.followUp':message,
    'comment.replied':message,
    approved:good,
    completed:good,
    issued:good,
    restored:good,
    reactivated:good,
    created:good,
    joined:good,
    granted:good,
    rejected:bad,
    cancelled:bad,
    removed:bad,
    deleted:bad,
    unpublished:bad,
    suspended:bad,
    revoked:bad,
    applied:bad,
    submitted:waiting,
    changesRequested:waiting,
    gradingNeeded:waiting,
    scheduled:waiting,
    rescheduled:waiting,
    timeChanged:waiting,
    dueDateChanged:waiting,
    dueSoon:waiting,
    startingSoon:waiting,
    openingSoon:waiting,
    closingSoon:waiting
}
