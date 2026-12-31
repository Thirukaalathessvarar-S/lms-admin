import {countWord , formatDay , formatLeft , formatLength} from './format.ts'
import {shortTitle} from './actionLabel.ts'
import type {CourseOutlook , StudentAssignment , StudentExam , WorkRowItem , WorkState} from '../interfaces/types.ts'

const noWork: WorkState = {id:'' , step:'open' , text:'' , deadlineAt:'' , attemptId:''};
const TO_DO = ['in_progress' , 'open' , 'overdue'];

// the state words of an exam as the status words of the badges
const examStates : {[step:string]:string} = {running:'in_progress' , checking:'graded' , used_up:'failed' , waiting:'scheduled'};

export function workOf(outlook:CourseOutlook , id:string){
    return outlook.works.find((work)=>work.id===id) ?? noWork;
}

export function examBadge(step:string){
    return examStates[step] ?? step;
}

// why an exam is where it is , and what opens it
export function examNote(exam:StudentExam , work:WorkState){
    const notes : {[step:string]:string} = {
        not_open:exam.mode==='batch' ? 'Opens when all lessons and required work are done and your batch has a time' : 'Opens when all lessons and required work are done',
        scheduled:exam.opensAt ? `Opens on ${formatDay(exam.opensAt , true)}` : '',
        closed:exam.closesAt ? `Closed on ${formatDay(exam.closesAt , true)}` : '',
        used_up:work.text==='' ? 'No tries left' : `${work.text}, no tries left`,
        running:work.deadlineAt==='' ? '' : `The clock ends ${formatDay(work.deadlineAt , true)}`,
        checking:'Your teacher checks it now',
        open:exam.closesAt ? `Open until ${formatDay(exam.closesAt , true)}` : ''
    };
    return notes[work.step] ?? work.text;
}

// the late window in words , both dates of an assignment stand together
export function lateNote(assignment:StudentAssignment){
    return assignment.cutOffAt ? `Late hand-ins accepted until ${formatDay(assignment.cutOffAt , true)}, marked as late.` : 'Late hand-ins are accepted, marked as late.';
}

function assignmentRow(assignment:StudentAssignment , work:WorkState): WorkRowItem{
    const isToDo = TO_DO.includes(work.step);
    const isMarked = work.step==='passed' || work.step==='failed';
    const seconds = Math.floor((new Date(assignment.dueAt).getTime() - Date.now()) / 1000);
    const notes : {[step:string]:string} = {closed:`Closed on ${formatDay(assignment.cutOffAt ?? assignment.dueAt , true)}, not handed in` , submitted:'Your teacher marks it next'};
    return {
        id:assignment.id,
        icon:'fa-solid fa-file-pen',
        title:assignment.title,
        state:work.step,
        isRequired:assignment.isRequired,
        note:isToDo ? [work.text===''? '' : `${work.text}.` , lateNote(assignment)].filter((part)=>part!=='').join(' ') : notes[work.step] ?? work.text,
        facts:[
            {icon:'fa-solid fa-calendar' , text:`Due ${formatDay(assignment.dueAt , true)}`},
            ...(work.step==='open' ? [{icon:'fa-solid fa-clock' , text:formatLeft(Math.max(0 , seconds))}] : []),
            {icon:'fa-solid fa-star' , text:`${assignment.maxMarks}\u00a0marks`}
        ],
        label:`${isToDo ? 'Hand in' : isMarked ? 'See marks:' : 'View'} ${shortTitle(assignment.title)}`,
        to:`/assignments/${assignment.id}`
    };
}

function examRow(exam:StudentExam , work:WorkState , courseId:string): WorkRowItem{
    const verbs : {[step:string]:string} = {open:work.attemptId==='' ? 'Start' : 'Try again:' , running:'Continue:' , passed:'See result:' , used_up:'See result:'};
    return {
        id:exam.id,
        icon:'fa-solid fa-stopwatch',
        title:exam.title,
        state:examBadge(work.step),
        isRequired:exam.isMandatory,
        note:examNote(exam , work),
        facts:[
            {icon:'fa-solid fa-circle-question' , text:countWord(exam.questionCount , 'question')},
            {icon:'fa-solid fa-clock' , text:formatLength(exam.timeLimitSeconds)},
            {icon:'fa-solid fa-bullseye' , text:`${exam.passPercent}%\u00a0to\u00a0pass`}
        ],
        label:`${verbs[work.step] ?? 'View'} ${shortTitle(exam.title)}`,
        to:`/exams/${exam.id}?courseId=${courseId}${work.step==='running' ? `&attempt=${work.attemptId}` : ''}`
    };
}

// a running exam first , then the open ones , then what opens later
function examPlace(state:string){
    const place = ['in_progress' , 'open' , 'scheduled' , 'not_open' , 'graded'].indexOf(state);
    return place===-1 ? 5 : place;
}

// what is still open comes first , the nearest date on top , and only the most urgent row gets the filled button
export function courseWork(outlook:CourseOutlook){
    const sorted = [...outlook.assignments].sort((first , second)=>Number(TO_DO.includes(workOf(outlook , second.id).step)) - Number(TO_DO.includes(workOf(outlook , first.id).step)) || new Date(first.dueAt).getTime() - new Date(second.dueAt).getTime());
    const assignments = sorted.map((assignment)=>assignmentRow(assignment , workOf(outlook , assignment.id)));
    const exams = outlook.exams.map((exam)=>examRow(exam , workOf(outlook , exam.id) , outlook.courseId)).sort((first , second)=>examPlace(first.state) - examPlace(second.state));
    const main = exams.find((row)=>row.state==='in_progress') ?? assignments.find((row)=>TO_DO.includes(row.state)) ?? exams.find((row)=>row.state==='open');
    return {assignments , exams , mainId:main?.id ?? ''};
}
