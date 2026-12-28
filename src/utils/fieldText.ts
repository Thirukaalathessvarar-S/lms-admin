import type {Lesson} from '../interfaces/types.ts'
import {formatBytes} from './fileCheck.ts'
import {countWord , formatDateTime , formatLength , formatPrice} from './format.ts'

// one value of a change as a person reads it
export function fieldText(field:string , value:unknown , lessons:Lesson[]){
    if(value===null || value===undefined || value===''){
        return 'nothing';
    }
    if(typeof value==='boolean'){
        return value ? 'Yes' : 'No';
    }
    if(field==='questions' && Array.isArray(value)){
        return countWord(value.length , 'question');
    }
    if(Array.isArray(value)){
        return value.join(', ');
    }
    if(field==='dueAt' || field==='cutOffAt'){
        return formatDateTime(String(value));
    }
    if(field==='durationSeconds' || field==='timeLimitSeconds'){
        return formatLength(Number(value));
    }
    if(field==='price'){
        return formatPrice(Number(value));
    }
    if(field==='maxFileSizeBytes'){
        return formatBytes(Number(value));
    }
    if(field==='lessonId' || field==='unlockLessonId'){
        return lessons.find((lesson)=>lesson.id===value)?.title ?? 'a new lesson';
    }
    if(field==='mode'){
        return value==='batch' ? 'by batch' : 'when the course is done';
    }
    return String(value);
}
