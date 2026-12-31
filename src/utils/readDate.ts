import {formatDate , formatDateTime} from './format.ts'

// what a field holds while its typed text is no date
export const BAD_DATE = 'unreadable';

const datePattern = /^(\d{1,2})[\s/.-]*(\d{1,2}|[a-z]{3,9})[\s/.,-]+(\d{4}|\d{2})(?:[,\s]+(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?)?$/i;
const months = ['jan' , 'feb' , 'mar' , 'apr' , 'may' , 'jun' , 'jul' , 'aug' , 'sep' , 'oct' , 'nov' , 'dec'];

// 15/01/2027 , 15 Jan 2027 and 15-1-27 are one date , with the time after it where the field has one
export function readDate(text:string , hasTime:boolean){
    if(text.trim()===''){
        return '';
    }
    const match = datePattern.exec(text.trim());
    if(!match || (hasTime && match[4]===undefined)){
        return BAD_DATE;
    }
    const day = Number(match[1]);
    const month = Number(match[2]) ? Number(match[2]) - 1 : months.indexOf(match[2].slice(0 , 3).toLowerCase());
    const year = Number(match[3]) < 100 ? 2000 + Number(match[3]) : Number(match[3]);
    const half = match[6]?.toLowerCase();
    const typedHour = Number(match[4] ?? 0);
    const hour = half==='pm' && typedHour < 12 ? typedHour + 12 : half==='am' && typedHour===12 ? 0 : typedHour;
    const minute = Number(match[5] ?? 0);
    const date = new Date(year , month , day , hour , minute);
    const isReal = month >= 0 && date.getMonth()===month && date.getDate()===day && hour < 24 && minute < 60 && (!half || typedHour <= 12);
    return isReal ? date.toISOString() : BAD_DATE;
}

// the picked date as the field shows it
export function dateText(value:string , hasTime:boolean){
    return value==='' || value===BAD_DATE ? '' : (hasTime ? formatDateTime(value) : formatDate(value)).replaceAll('\u00a0' , ' ');
}

// what is wrong with a date field , empty when nothing is
export function dateProblem(label:string , value:string , isRequired:boolean){
    if(value===BAD_DATE){
        return `${label}: use a date like 15 Jan 2027, 5:30 pm`;
    }
    return isRequired && value==='' ? `${label} is required` : '';
}
