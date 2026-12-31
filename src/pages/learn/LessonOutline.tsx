import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {formatDay , formatLength} from '../../utils/format.ts'
import {Button} from '../../components/common/Button.tsx'
import {groupBySection} from '../../utils/sections.ts'
import type {StudentLesson , LessonOutlineProps} from '../../interfaces/types.ts'

// a lesson has a tick or an empty circle , and its own length
export function LessonOutline({lessonId , onPick} : LessonOutlineProps){
    const lessons = useSelector((state:RootState)=>state.studentLesson.items);
    const counted = lessons.filter((lesson)=>!lesson.cancelledAt);
    const hasLocked = lessons.some((lesson)=>lesson.isLocked);

    function lengthOf(lesson:StudentLesson){
        if(lesson.type==='live'){
            return (lesson.durationMinutes ?? 0) * 60;
        }
        return lesson.durationSeconds ?? 0;
    }

    const totalSeconds = counted.reduce((sum , lesson)=>sum + lengthOf(lesson) , 0);

    function rowIcon(lesson:StudentLesson){
        if(lesson.cancelledAt){
            return 'fa-solid fa-ban';
        }
        if(lesson.isCompleted){
            return 'fa-solid fa-check';
        }
        return lesson.isLocked ? 'fa-solid fa-lock' : 'fa-regular fa-circle';
    }

    // the kind and the length , a live class also says when
    function rowText(lesson:StudentLesson){
        const parts = lesson.type==='live' ? ['Live class' , lesson.startsAt ? formatDay(lesson.startsAt , true) : ''] : ['Video'];
        if(lengthOf(lesson) > 0){
            parts.push(formatLength(lengthOf(lesson)));
        }
        if(lesson.cancelledAt){
            parts.push('cancelled');
        }
        if(lesson.isRequired===false){
            parts.push('optional');
        }
        return parts.filter((part)=>part!=='').join(', ');
    }

    function groupText(items:StudentLesson[]){
        const shown = items.filter((lesson)=>!lesson.cancelledAt);
        const seconds = shown.reduce((sum , lesson)=>sum + lengthOf(lesson) , 0);
        return `${shown.filter((lesson)=>lesson.isCompleted).length}/${shown.length}\u00a0done${seconds > 0 ? `, ${formatLength(seconds)}` : ''}`;
    }

    return(
        <div className="flex flex-col gap-[16px]">
            <div>
                <div className="flex flex-wrap items-center gap-[10px]"><h3>Lessons</h3><span className="count-pill">{counted.filter((lesson)=>lesson.isCompleted).length}&nbsp;of&nbsp;{counted.length} done</span></div>
                {totalSeconds > 0 && <p className="small-text mt-[4px]">{formatLength(totalSeconds)} in all</p>}
                {hasLocked && <p className="small-text mt-[4px]">Lessons open one by one, each when you finish the one before.</p>}
            </div>
            {groupBySection(lessons , (lesson)=>lesson.section).map((group)=>(
                <div key={group.key} className="flex flex-col gap-[4px]">
                    {group.name!=='' && <div className="flex flex-wrap justify-between items-center gap-x-[12px] mb-[4px]"><p className="eyebrow">{group.name}</p><p className="meter-number">{groupText(group.items)}</p></div>}
                    {group.items.map((lesson)=>{
                        const isDone = !!lesson.isCompleted;
                        return(
                            <Button key={lesson.id} label="" title={lesson.title} variant={lesson.id===lessonId ? 'lesson-row lesson-row-active' : 'lesson-row'} onClick={()=>onPick(lesson.id)}>
                                <span title={isDone ? 'Done' : undefined} className={isDone ? 'lesson-mark lesson-mark-done' : 'lesson-mark'}><i className={rowIcon(lesson)}></i></span>
                                <span className="flex-1 flex flex-col overflow-hidden"><span className="label line-clamp-2 wrap-anywhere">{lessons.indexOf(lesson) + 1}. {lesson.title}</span><span className="small-text">{rowText(lesson)}</span></span>
                            </Button>
                        )
                    })}
                </div>
            ))}
        </div>
    )
}
