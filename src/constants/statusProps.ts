import type {StatusLook} from '../interfaces/types.ts'

// every status of the api as a plain word , an icon and a tone
const statusLooks : {[status:string]:StatusLook} = {
    draft:{label:'Draft' , icon:'fa-solid fa-pen' , variant:'badge-mustard'},
    pending:{label:'Waiting for an admin' , icon:'fa-solid fa-hourglass-half' , variant:'badge-mustard'},
    approved:{label:'Live' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    rejected:{label:'Rejected' , icon:'fa-solid fa-circle-xmark' , variant:'badge-dark'},
    changes_requested:{label:'Changes asked for' , icon:'fa-solid fa-comment-dots' , variant:'badge-mustard'},
    unpublished:{label:'Unpublished' , icon:'fa-solid fa-eye-slash' , variant:'badge-dark'},
    active:{label:'Active' , icon:'fa-solid fa-circle-play' , variant:'badge-green'},
    suspended:{label:'Suspended' , icon:'fa-solid fa-ban' , variant:'badge-dark'},
    completed:{label:'Completed' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    expired:{label:'Expired' , icon:'fa-solid fa-calendar-xmark' , variant:'badge-dark'},
    cancelled:{label:'Cancelled' , icon:'fa-solid fa-ban' , variant:'badge-dark'},
    in_progress:{label:'In progress' , icon:'fa-solid fa-spinner' , variant:'badge-slate'},
    submitted:{label:'To mark' , icon:'fa-solid fa-inbox' , variant:'badge-mustard'},
    graded:{label:'Marked, not sent' , icon:'fa-solid fa-pen-to-square' , variant:'badge-slate'},
    returned:{label:'Sent to student' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    published:{label:'Result is out' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    passed:{label:'Passed' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    failed:{label:'Not passed' , icon:'fa-solid fa-circle-xmark' , variant:'badge-dark'},
    valid:{label:'Valid' , icon:'fa-solid fa-circle-check' , variant:'badge-green'},
    revoked:{label:'Revoked' , icon:'fa-solid fa-ban' , variant:'badge-dark'},
    hidden:{label:'Hidden from students' , icon:'fa-solid fa-eye-slash' , variant:'badge-sage'},
    change_waiting:{label:'Change waiting' , icon:'fa-solid fa-hourglass-half' , variant:'badge-mustard'},
    will_delete:{label:'Will be deleted' , icon:'fa-solid fa-trash' , variant:'badge-dark'},
    will_restore:{label:'Will be restored' , icon:'fa-solid fa-rotate-left' , variant:'badge-mustard'},
    new_waiting:{label:'New, waits for approval' , icon:'fa-solid fa-hourglass-half' , variant:'badge-mustard'}
}

export function statusLook(status:string): StatusLook{
    return statusLooks[status] ?? {label:status.replaceAll('_' , ' ') , icon:'fa-solid fa-circle-info' , variant:'badge-sage'};
}
