import type {ChangedFields} from '../interfaces/types.ts'

// only what differs from the saved item , so an admin reads the real changes
export function changedFields(body:ChangedFields , saved:ChangedFields | undefined){
    if(!saved){
        return body;
    }
    return Object.fromEntries(Object.entries(body).filter(([field , value])=>!isSameValue(value , saved[field])));
}

// an empty text and no value mean the same
export function isSameValue(value:unknown , other:unknown){
    return JSON.stringify(value==='' ? null : value)===JSON.stringify(other==='' || other===undefined ? null : other);
}
