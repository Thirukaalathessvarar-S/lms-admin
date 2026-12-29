import type {ActivityAction} from '../interfaces/types.ts'

const good = 'notice-icon notice-icon-good';
const bad = 'notice-icon notice-icon-bad';
const plain = 'notice-icon';

// each sentence reads : actor , text , then the person it was about
export const activityText: {[action in ActivityAction]:{label:string; text:string; icon:string; variant:string}} = {
    'user.created':{label:'Account added' , text:'added the account of' , icon:'fa-solid fa-user-plus' , variant:plain},
    'user.roleChanged':{label:'Role changed' , text:'changed the role of' , icon:'fa-solid fa-user-gear' , variant:plain},
    'user.suspended':{label:'Account suspended' , text:'suspended' , icon:'fa-solid fa-user-lock' , variant:bad},
    'user.reactivated':{label:'Account reactivated' , text:'reactivated' , icon:'fa-solid fa-user-check' , variant:good},
    'user.removed':{label:'Account removed' , text:'removed the account of' , icon:'fa-solid fa-user-minus' , variant:bad},
    'user.erased':{label:'Personal details erased' , text:'erased the personal details of' , icon:'fa-solid fa-eraser' , variant:bad},
    'testimonial.approved':{label:'Testimonial approved' , text:'approved a testimonial of' , icon:'fa-solid fa-quote-left' , variant:good},
    'testimonial.rejected':{label:'Testimonial rejected' , text:'rejected a testimonial of' , icon:'fa-solid fa-quote-left' , variant:bad},
    'announcement.sent':{label:'Announcement sent' , text:'sent an announcement' , icon:'fa-solid fa-bullhorn' , variant:plain},
    'enrollment.removed':{label:'Student removed from a course' , text:'unenrolled' , icon:'fa-solid fa-user-xmark' , variant:bad},
    'course.approved':{label:'Course approved' , text:'approved a course of' , icon:'fa-solid fa-check' , variant:good},
    'course.rejected':{label:'Course rejected' , text:'rejected a course of' , icon:'fa-solid fa-xmark' , variant:bad},
    'course.changesRequested':{label:'Course changes requested' , text:'asked for course changes from' , icon:'fa-solid fa-pen' , variant:plain},
    'revision.approved':{label:'Course update approved' , text:'approved a course update of' , icon:'fa-solid fa-check' , variant:good},
    'revision.rejected':{label:'Course update rejected' , text:'rejected a course update of' , icon:'fa-solid fa-xmark' , variant:bad},
    'revision.changesRequested':{label:'Update changes requested' , text:'asked for update changes from' , icon:'fa-solid fa-pen' , variant:plain},
    'review.approved':{label:'Review approved' , text:'approved a review of' , icon:'fa-solid fa-star' , variant:good},
    'review.rejected':{label:'Review rejected' , text:'rejected a review of' , icon:'fa-solid fa-star' , variant:bad},
    'penalty.applied':{label:'Penalty applied' , text:'applied a penalty to' , icon:'fa-solid fa-triangle-exclamation' , variant:bad},
    'penalty.changed':{label:'Penalty changed' , text:'changed a penalty of' , icon:'fa-solid fa-pen' , variant:plain},
    'penalty.removed':{label:'Penalty removed' , text:'removed a penalty of' , icon:'fa-solid fa-check' , variant:good},
    'penalty.suggestionRejected':{label:'Suggested penalty rejected' , text:'rejected a suggested penalty for' , icon:'fa-solid fa-xmark' , variant:plain},
    'certificate.revoked':{label:'Certificate revoked' , text:'revoked a certificate of' , icon:'fa-solid fa-award' , variant:bad}
};

export const activityActionOptions = Object.entries(activityText).map(([value , {label}])=>({value , label}));
