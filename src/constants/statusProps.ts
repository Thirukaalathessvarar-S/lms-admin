import type {StatusLook} from '../interfaces/types.ts'

// every status of the api as a plain word , an icon and a tone
const statusLooks : {[status:string]:StatusLook} = {
    draft:{label:'Draft' , icon:'fa-solid fa-pen' , variant:'badge-mustard'},
    pending:{label:'Waiting for an admin' , icon:'fa-solid fa-hourglass-half' , variant:'badge-mustard'},
    approved:{label:'Live' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    rejected:{label:'Rejected' , icon:'fa-solid fa-circle-xmark' , variant:'badge-dark badge-bad'},
    changes_requested:{label:'Changes asked for' , icon:'fa-solid fa-comment-dots' , variant:'badge-mustard'},
    unpublished:{label:'Unpublished' , icon:'fa-solid fa-eye-slash' , variant:'badge-dark'},
    active:{label:'Active' , icon:'fa-solid fa-circle-play' , variant:'badge-green'},
    suspended:{label:'Suspended' , icon:'fa-solid fa-ban' , variant:'badge-dark'},
    removed:{label:'Removed' , icon:'fa-solid fa-user-slash' , variant:'badge-dark'},
    completed:{label:'Completed' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    expired:{label:'Expired' , icon:'fa-solid fa-calendar-xmark' , variant:'badge-dark'},
    cancelled:{label:'Cancelled' , icon:'fa-solid fa-ban' , variant:'badge-dark'},
    in_progress:{label:'In progress' , icon:'fa-solid fa-spinner' , variant:'badge-slate'},
    submitted:{label:'To mark' , icon:'fa-solid fa-inbox' , variant:'badge-mustard'},
    graded:{label:'Marked, not sent' , icon:'fa-solid fa-pen-to-square' , variant:'badge-slate'},
    returned:{label:'Sent to student' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    published:{label:'Result is out' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    passed:{label:'Passed' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    failed:{label:'Not passed' , icon:'fa-solid fa-circle-xmark' , variant:'badge-dark badge-bad'},
    valid:{label:'Valid' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    revoked:{label:'Revoked' , icon:'fa-solid fa-ban' , variant:'badge-dark'},
    hidden:{label:'Hidden from students' , icon:'fa-solid fa-eye-slash' , variant:'badge-sage'},
    on_now:{label:'On now' , icon:'fa-solid fa-tower-broadcast' , variant:'badge-green'},
    has_recording:{label:'Recording added' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    no_recording:{label:'No recording yet' , icon:'fa-regular fa-circle' , variant:'badge-mustard'},
    open_now:{label:'Open' , icon:'fa-solid fa-lock-open' , variant:'badge-green'},
    late_only:{label:'Late work only' , icon:'fa-solid fa-clock' , variant:'badge-mustard'},
    closed_now:{label:'Closed' , icon:'fa-solid fa-lock' , variant:'badge-dark'},
    account_removed:{label:'Account removed' , icon:'fa-solid fa-user-slash' , variant:'badge-dark'},
    change_waiting:{label:'Change waiting' , icon:'fa-solid fa-hourglass-half' , variant:'badge-mustard'},
    will_delete:{label:'Will be deleted' , icon:'fa-solid fa-trash' , variant:'badge-dark'},
    will_restore:{label:'Will be restored' , icon:'fa-solid fa-rotate-left' , variant:'badge-mustard'},
    new_waiting:{label:'New, waits for approval' , icon:'fa-solid fa-hourglass-half' , variant:'badge-mustard'}
}

export function statusLook(status:string): StatusLook{
    return statusLooks[status] ?? {label:status.replaceAll('_' , ' ') , icon:'fa-solid fa-circle-info' , variant:'badge-sage'};
}

// student side
// every status of the api as a plain word , an icon and a tone
const studentStatusLooks : {[status:string]:StatusLook} = {
    active:{label:'Active' , icon:'fa-solid fa-circle-play' , variant:'badge-slate'},
    completed:{label:'Completed' , icon:'fa-solid fa-circle-check' , variant:'badge-good'},
    published:{label:'Result is out' , icon:'fa-solid fa-circle-check' , variant:'badge-slate'},
    passed:{label:'Passed' , icon:'fa-solid fa-circle-check' , variant:'badge-good'},
    approved:{label:'Published' , icon:'fa-solid fa-circle-check' , variant:'badge-slate'},
    valid:{label:'Valid' , icon:'fa-solid fa-circle-check' , variant:'badge-slate'},
    open:{label:'Open now' , icon:'fa-solid fa-lock-open' , variant:'badge-slate'},
    draft:{label:'Draft' , icon:'fa-solid fa-pen' , variant:'badge-mustard'},
    pending:{label:'Being checked' , icon:'fa-solid fa-hourglass-half' , variant:'badge-mustard'},
    returned:{label:'Marked' , icon:'fa-solid fa-reply' , variant:'badge-slate'},
    due_soon:{label:'Due soon' , icon:'fa-solid fa-clock' , variant:'badge-mustard'},
    submitted:{label:'Handed in' , icon:'fa-solid fa-paper-plane' , variant:'badge-slate'},
    graded:{label:'Being checked' , icon:'fa-solid fa-hourglass-half' , variant:'badge-slate'},
    in_progress:{label:'In progress' , icon:'fa-solid fa-spinner' , variant:'badge-slate'},
    scheduled:{label:'Scheduled' , icon:'fa-solid fa-calendar' , variant:'badge-slate'},
    failed:{label:'Not passed' , icon:'fa-solid fa-circle-xmark' , variant:'badge-error'},
    cancelled:{label:'Cancelled' , icon:'fa-solid fa-ban' , variant:'badge-dark'},
    expired:{label:'Expired' , icon:'fa-solid fa-calendar-xmark' , variant:'badge-dark'},
    overdue:{label:'Late' , icon:'fa-solid fa-circle-xmark' , variant:'badge-error'},
    rejected:{label:'Not published' , icon:'fa-solid fa-circle-xmark' , variant:'badge-dark'},
    revoked:{label:'Revoked' , icon:'fa-solid fa-ban' , variant:'badge-dark'},
    closed:{label:'Closed' , icon:'fa-solid fa-lock' , variant:'badge-dark'},
    not_open:{label:'Not open yet' , icon:'fa-solid fa-lock' , variant:'badge-sage'},
    not_started:{label:'Not started' , icon:'fa-regular fa-circle' , variant:'badge-sage'}
}

export function studentStatusLook(status:string): StatusLook{
    return studentStatusLooks[status] ?? {label:status.replaceAll('_' , ' ') , icon:'fa-solid fa-circle-info' , variant:'badge-sage'};
}
