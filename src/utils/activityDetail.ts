import {roleLabel} from './roles.ts'
import {audienceOptions} from '../constants/menuProps.ts'
import type {Activity , Role} from '../interfaces/types.ts'

// the plain facts a row carries , as one short line
export function activityDetail({details}:Activity){
    const {from , to , role , audience , recipientCount , source , points} = details;
    if(from && to){
        return `${roleLabel(from as Role)} to ${roleLabel(to as Role)}`;
    }
    if(role){
        return roleLabel(role as Role);
    }
    if(audience){
        return `${audienceOptions.find((option)=>option.value===audience)?.label} , ${recipientCount}`;
    }
    if(source){
        return `${source==='quiz' ? 'Quiz' : 'Exam'} , marks ${points}`;
    }
    return '';
}
