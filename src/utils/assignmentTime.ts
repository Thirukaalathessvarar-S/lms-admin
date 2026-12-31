import {formatDateTime , isPast , timeLeft} from './format.ts'
import type {Assignment , RowFact} from '../interfaces/types.ts'

// open , only late work , or closed : what a student can still do now
export function assignmentState(assignment:Assignment){
    if(!isPast(assignment.dueAt)){
        return 'open_now';
    }
    return isPast(assignment.cutOffAt) ? 'closed_now' : 'late_only';
}

// both dates in words , the next one with the time left
export function assignmentDates(assignment:Assignment): RowFact[]{
    const state = assignmentState(assignment);
    const due = `${state==='open_now' ? 'Due' : 'Was due'} ${formatDateTime(assignment.dueAt)}${state==='open_now' ? `, ${timeLeft(assignment.dueAt)}` : ''}`;
    const facts = [{icon:'fa-solid fa-calendar-day' , text:due}];
    if(assignment.cutOffAt){
        facts.push({icon:'fa-solid fa-calendar-xmark' , text:state==='closed_now' ? `Late work ended ${formatDateTime(assignment.cutOffAt)}` : `Late work until ${formatDateTime(assignment.cutOffAt)}${state==='late_only' ? `, ${timeLeft(assignment.cutOffAt)}` : ''}`});
    }
    else if(state==='late_only'){
        facts.push({icon:'fa-solid fa-calendar-xmark' , text:'Late work has no end date'});
    }
    return facts;
}

// what is still open first , the nearest date on top
export function sortAssignments(assignments:Assignment[]){
    const isOver = (item:Assignment)=>assignmentState(item)==='open_now' ? 0 : 1;
    return [...assignments].sort((a , b)=>isOver(a) - isOver(b) || (isOver(a)===0 ? a.dueAt.localeCompare(b.dueAt) : b.dueAt.localeCompare(a.dueAt)));
}
