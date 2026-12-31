import {shortTitle} from './actionLabel.ts'
import {formatLength , isPast} from './format.ts'
import type {ComingItem , Course , CourseOutlook , StudentLesson} from '../interfaces/types.ts'

const STATE_ORDER = ['running' , 'late' , 'now' , 'next'];
const EXAM_OVER = ['passed' , 'checking' , 'used_up' , 'closed'];

// the next thing to watch , live classes have their own list
export function findNextLesson(lessons:StudentLesson[]){
    return lessons.find((lesson)=>lesson.type==='video' && !lesson.isCompleted && !lesson.isLocked);
}

export function lessonEnd(lesson:StudentLesson){
    return new Date(new Date(lesson.startsAt ?? 0).getTime() + (lesson.durationMinutes ?? 0) * 60 * 1000).toISOString();
}

// all that has a clock or a date : a running exam first , then late work , then the nearest date
export function findComing(outlooks:CourseOutlook[] , courses:{[courseId:string]:Course | null}){
    const items: ComingItem[] = [];
    for(const outlook of outlooks){
        const courseTitle = courses[outlook.courseId]?.title ?? '';
        for(const lesson of outlook.lessons){
            if(lesson.type==='live' && lesson.startsAt && !lesson.cancelledAt && !isPast(lessonEnd(lesson))){
                const isOn = isPast(lesson.startsAt);
                items.push({id:lesson.id , icon:'fa-solid fa-video' , title:lesson.title , courseTitle , at:isOn ? lessonEnd(lesson) : lesson.startsAt , word:isOn ? 'On now, ends' : 'Starts' , length:formatLength((lesson.durationMinutes ?? 0) * 60) , state:isOn ? 'now' : 'next' , label:`${isOn ? 'Join' : 'View'} ${shortTitle(lesson.title)}` , to:`/learn/${outlook.courseId}?lesson=${lesson.id}`});
            }
        }
        for(const assignment of outlook.assignments){
            const step = outlook.works.find((work)=>work.id===assignment.id)?.step ?? 'open';
            if(step==='open' || step==='overdue'){
                items.push({id:assignment.id , icon:'fa-solid fa-file-pen' , title:assignment.title , courseTitle , at:assignment.dueAt , word:'Due' , length:'' , state:step==='overdue' ? 'late' : 'next' , label:`Hand in ${shortTitle(assignment.title)}` , to:`/assignments/${assignment.id}`});
            }
        }
        for(const exam of outlook.exams){
            const work = outlook.works.find((item)=>item.id===exam.id);
            const to = `/exams/${exam.id}?courseId=${outlook.courseId}`;
            const row = {id:exam.id , icon:'fa-solid fa-stopwatch' , title:exam.title , courseTitle , length:formatLength(exam.timeLimitSeconds)};
            if(work?.step==='running'){
                items.push({...row , at:work.deadlineAt , word:'Clock ends' , length:'' , state:'running' , label:`Continue: ${shortTitle(exam.title)}` , to:`${to}&attempt=${work.attemptId}`});
            }
            else if(exam.closesAt && !EXAM_OVER.includes(work?.step ?? '')){
                const isOpen = !exam.opensAt || isPast(exam.opensAt);
                items.push({...row , at:isOpen ? exam.closesAt : exam.opensAt ?? exam.closesAt , word:isOpen ? 'Closes' : 'Opens' , state:'next' , label:`View ${shortTitle(exam.title)}` , to});
            }
        }
    }
    return items.sort((first , second)=>STATE_ORDER.indexOf(first.state) - STATE_ORDER.indexOf(second.state) || new Date(first.at).getTime() - new Date(second.at).getTime());
}

// only these lessons show their quizzes to the student
export function openLessonIds(lessons:StudentLesson[]){
    return lessons.filter((lesson)=>lesson.type==='video' && !lesson.isLocked).map((lesson)=>lesson.id);
}
