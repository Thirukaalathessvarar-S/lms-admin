import {countWord , formatDay , formatLength , isPast} from './format.ts'
import {findNextLesson , lessonEnd} from './outlook.ts'
import type {CourseOutlook , LessonQuiz , OutlineItem , StudentLesson , WorkState} from '../interfaces/types.ts'

const noWork: WorkState = {id:'' , step:'open' , text:'' , deadlineAt:'' , attemptId:''};

// the state words of an exam as the status words of the badges
const examStates : {[step:string]:string} = {running:'in_progress' , checking:'graded' , used_up:'failed' , waiting:'scheduled'};

function lessonItem(lesson:StudentLesson , nextId:string): OutlineItem{
    const isLive = lesson.type==='live';
    const row: OutlineItem = {id:lesson.id , kind:'lesson' , icon:'' , title:lesson.title , text:isLive ? 'Live class' : `Video, ${formatLength(lesson.durationSeconds)}` , state:'open' , note:'' , to:`/learn/${lesson.courseId}?lesson=${lesson.id}`};
    if(isLive && lesson.startsAt){
        row.text = `Live class, ${formatDay(lesson.startsAt , true)}, ${formatLength((lesson.durationMinutes ?? 0) * 60)}`;
    }
    if(lesson.cancelledAt){
        return {...row , state:'cancelled' , note:'This class was cancelled' , to:''};
    }
    if(lesson.isCompleted){
        return {...row , state:'done'};
    }
    if(lesson.isLocked){
        return {...row , state:'locked' , to:''};
    }
    if(isLive && lesson.startsAt && isPast(lessonEnd(lesson))){
        return {...row , note:'This class is over'};
    }
    return lesson.id===nextId ? {...row , state:'next'} : row;
}

// every lesson , quiz , assignment and exam in its place
export function courseOutline(outlook:CourseOutlook , quizzes:LessonQuiz[]){
    const nextId = findNextLesson(outlook.lessons)?.id ?? '';
    const workOf = (id:string)=>outlook.works.find((work)=>work.id===id) ?? noWork;

    function assignmentItems(lessonId:string | null){
        return outlook.assignments.filter((assignment)=>(outlook.lessons.some((lesson)=>lesson.id===assignment.lessonId) ? assignment.lessonId : null)===lessonId).map((assignment): OutlineItem=>{
            const work = workOf(assignment.id);
            const note = work.step==='closed' ? `Closed on ${formatDay(assignment.cutOffAt ?? assignment.dueAt)}` : work.step==='overdue' ? `Late, due ${formatDay(assignment.dueAt)}` : work.text;
            return {id:assignment.id , kind:'work' , icon:'fa-solid fa-file-pen' , title:assignment.title , text:`Assignment, due ${formatDay(assignment.dueAt)}` , state:work.step , note , to:`/assignments/${assignment.id}`};
        });
    }

    const lessonGroups = outlook.lessons.map((lesson)=>({
        section:lesson.section ?? '',
        lesson,
        items:[
            lessonItem(lesson , nextId),
            ...quizzes.filter((quiz)=>quiz.lessonId===lesson.id).map((quiz): OutlineItem=>({id:quiz.id , kind:'work' , icon:'fa-solid fa-circle-question' , title:quiz.title , text:'Quiz' , state:quiz.step , note:quiz.text , to:`/quizzes/${quiz.id}`})),
            ...assignmentItems(lesson.id)
        ]
    }));
    const finalItems = [
        ...assignmentItems(null),
        ...outlook.exams.map((exam): OutlineItem=>{
            const work = workOf(exam.id);
            const notes : {[step:string]:string} = {
                not_open:'Opens when all lessons and required work are done',
                scheduled:exam.opensAt ? `Opens on ${formatDay(exam.opensAt , true)}` : '',
                closed:exam.closesAt ? `Closed on ${formatDay(exam.closesAt)}` : '',
                used_up:work.text==='' ? 'No tries left' : `${work.text}, no tries left`,
                open:exam.closesAt ? `Open until ${formatDay(exam.closesAt , true)}` : ''
            };
            return {id:exam.id , kind:'work' , icon:'fa-solid fa-stopwatch' , title:exam.title , text:`Exam, ${countWord(exam.questionCount , 'question')}, ${formatLength(exam.timeLimitSeconds)}` , state:examStates[work.step] ?? work.step , note:notes[work.step] ?? work.text , to:`/exams/${exam.id}?courseId=${outlook.courseId}${work.step==='running' ? `&attempt=${work.attemptId}` : ''}`};
        })
    ];
    return {lessonGroups , finalItems};
}

// the main button names the next step : a lesson first , then work that is still open
export function nextStep(outlook:CourseOutlook , quizzes:LessonQuiz[]){
    const lesson = findNextLesson(outlook.lessons);
    if(lesson){
        const hasStarted = outlook.lessons.some((item)=>item.isCompleted);
        return {label:`${hasStarted ? 'Continue' : 'Start'}: ${lesson.title}` , to:`/learn/${outlook.courseId}?lesson=${lesson.id}`};
    }
    const {lessonGroups , finalItems} = courseOutline(outlook , quizzes);
    const work = [...lessonGroups.flatMap((group)=>group.items) , ...finalItems].find((item)=>item.kind==='work' && ['open' , 'overdue' , 'in_progress'].includes(item.state));
    return work ? {label:`${work.state==='in_progress' ? 'Continue' : 'Start'}: ${work.title}` , to:work.to} : null;
}
