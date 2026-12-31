import {countWord , formatDay , formatLength , isPast} from './format.ts'
import {shortTitle} from './actionLabel.ts'
import {examBadge , examNote , workOf} from './courseWork.ts'
import {findNextLesson , lessonEnd} from './outlook.ts'
import type {CourseOutlook , LessonQuiz , OutlineItem , StudentLesson} from '../interfaces/types.ts'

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

    function assignmentItems(lessonId:string | null){
        return outlook.assignments.filter((assignment)=>(outlook.lessons.some((lesson)=>lesson.id===assignment.lessonId) ? assignment.lessonId : null)===lessonId).map((assignment): OutlineItem=>{
            const work = workOf(outlook , assignment.id);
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
            const work = workOf(outlook , exam.id);
            return {id:exam.id , kind:'work' , icon:'fa-solid fa-stopwatch' , title:exam.title , text:`Exam, ${countWord(exam.questionCount , 'question')}, ${formatLength(exam.timeLimitSeconds)}` , state:examBadge(work.step) , note:examNote(exam , work) , to:`/exams/${exam.id}?courseId=${outlook.courseId}${work.step==='running' ? `&attempt=${work.attemptId}` : ''}`};
        })
    ];
    return {lessonGroups , finalItems};
}

// the main button names the next step : a lesson first , then work that is still open
export function nextStep(outlook:CourseOutlook , quizzes:LessonQuiz[]){
    const lesson = findNextLesson(outlook.lessons);
    if(lesson){
        const hasStarted = outlook.lessons.some((item)=>item.isCompleted);
        return {label:`${hasStarted ? 'Continue' : 'Start'}: ${shortTitle(lesson.title)}` , to:`/learn/${outlook.courseId}?lesson=${lesson.id}`};
    }
    const {lessonGroups , finalItems} = courseOutline(outlook , quizzes);
    const work = [...lessonGroups.flatMap((group)=>group.items) , ...finalItems].find((item)=>item.kind==='work' && ['open' , 'overdue' , 'in_progress'].includes(item.state));
    return work ? {label:`${work.state==='in_progress' ? 'Continue' : 'Start'}: ${shortTitle(work.title)}` , to:work.to} : null;
}
