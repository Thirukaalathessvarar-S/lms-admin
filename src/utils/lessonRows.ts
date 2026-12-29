import {changeStatus , newItems} from './revisionItems.ts'
import type {Lesson , LessonRowItem , RevisionItem} from '../interfaces/types.ts'

// the live lessons and the new ones that wait , each at the place it will have after approval
export function lessonRows(lessons:Lesson[] , changes:RevisionItem[]) : LessonRowItem[]{
    const live = lessons.map((lesson)=>{
        const change = changeStatus(changes , lesson.id);
        const content = changes.find((item)=>item.id===lesson.id)?.content ?? {};
        return {
            id:lesson.id,
            order:Number(content.order ?? lesson.order),
            title:lesson.title,
            section:String(content.section ?? lesson.section ?? ''),
            isLive:lesson.type==='live',
            isNew:false,
            isDraft:Boolean(content.isDraft ?? lesson.isDraft),
            isRequired:Boolean(content.isRequired ?? lesson.isRequired),
            isFreePreview:lesson.isFreePreview,
            seconds:lesson.durationSeconds,
            minutes:lesson.durationMinutes,
            change,
            statuses:[lesson.cancelledAt ? 'cancelled' : '' , change].filter((status)=>status!=='')
        };
    });
    const waiting = newItems(changes).map(({id , content})=>({
        id,
        order:Number(content.order ?? 0),
        title:String(content.title ?? ''),
        section:String(content.section ?? ''),
        isLive:false,
        isNew:true,
        isDraft:Boolean(content.isDraft ?? false),
        isRequired:Boolean(content.isRequired ?? true),
        isFreePreview:Boolean(content.isFreePreview ?? false),
        seconds:Number(content.durationSeconds ?? 0),
        minutes:null,
        change:'new_waiting',
        statuses:['new_waiting']
    }));
    return [...live , ...waiting].sort((first , second)=>first.order - second.order);
}
