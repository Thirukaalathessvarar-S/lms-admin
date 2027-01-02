import {shortTitle} from './actionLabel.ts'
import {formatDateTime , formatLength , glue , isPast , timeLeft} from './format.ts'
import type {DashboardClass , DashboardDue , DashboardSummary , TeacherDate} from '../interfaces/types.ts'

function classDate(item:DashboardClass): TeacherDate{
    return {
        id:item.lessonId,
        icon:'fa-solid fa-video',
        title:item.title,
        place:item.courseTitle,
        at:item.startsAt,
        when:`Starts ${formatDateTime(item.startsAt)}`,
        left:isPast(item.startsAt) ? 'Running now' : glue(`in ${timeLeft(item.startsAt).replace(/\sleft$/ , '')}`),
        length:formatLength(item.durationMinutes * 60),
        to:item.meetingUrl,
        label:`Start ${shortTitle(item.title)}`,
        isOutside:true
    }
}

function dueDate(item:DashboardDue): TeacherDate{
    const isExam = item.kind==='exam';
    return {
        id:`${item.id}-${item.batchName ?? ''}`,
        icon:isExam ? 'fa-solid fa-graduation-cap' : 'fa-solid fa-file-pen',
        title:item.title,
        place:item.batchName ? `${item.courseTitle}, ${item.batchName}` : item.courseTitle,
        at:item.dueAt,
        when:`${isExam ? 'Closes' : 'Due'} ${formatDateTime(item.dueAt)}`,
        left:timeLeft(item.dueAt),
        length:'',
        to:isExam ? `/exams/${item.id}/manage?courseId=${item.courseId}` : `/assignments/${item.id}/submissions`,
        label:`View ${shortTitle(item.title)}`,
        isOutside:false
    }
}

// live classes , assignments and exams in one list , the soonest first
export function teacherDates(summary:DashboardSummary): TeacherDate[]{
    const dates = [...summary.upcomingClasses.map(classDate) , ...(summary.dueDates ?? []).map(dueDate)];
    return dates.sort((first , second)=>first.at.localeCompare(second.at));
}
