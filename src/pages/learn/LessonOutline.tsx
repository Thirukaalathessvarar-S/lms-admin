import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {formatDateTime , formatLength} from '../../utils/format.ts'
import {Button} from '../../components/common/Button.tsx'
import {groupBySection} from '../../utils/sections.ts'
import type {StudentLesson , LessonOutlineProps} from '../../interfaces/types.ts'

export function LessonOutline({lessonId , onPick} : LessonOutlineProps){
    const lessons = useSelector((state:RootState)=>state.studentLesson.items);

    // each row says its state in an icon and in words
    function rowState(lesson:StudentLesson){
        if(lesson.cancelledAt){
            return {icon:'fa-solid fa-ban' , text:'Class cancelled'};
        }
        if(lesson.isCompleted){
            return {icon:'fa-solid fa-circle-check' , text:'Done'};
        }
        if(lesson.type==='live'){
            return {icon:'fa-solid fa-video' , text:`Live, ${formatDateTime(lesson.startsAt)}`};
        }
        if(lesson.isLocked){
            return {icon:'fa-solid fa-lock' , text:'Locked'};
        }
        return {icon:'fa-regular fa-circle-play' , text:formatLength(lesson.durationSeconds)};
    }

    return(
        <div className="flex flex-col gap-[6px]">
            <h3 className="mb-[6px]">Lessons</h3>
            {groupBySection(lessons , (lesson)=>lesson.section).map((group)=>(
                <div key={group.key} className="flex flex-col gap-[6px]">
                    {group.name!=='' && <p className="eyebrow">{group.name}</p>}
                {group.items.map((lesson)=>{
                    const index = lessons.indexOf(lesson);
                    const row = rowState(lesson);
                    return(
                        <Button key={lesson.id} label="" title={lesson.title} variant={lesson.id===lessonId ? 'lesson-row lesson-row-active' : 'lesson-row'} onClick={()=>onPick(lesson.id)}>
                            <i className={`${row.icon} fa-fw mt-[3px]`}></i>
                            <span className="flex-1"><span className="block label">{index + 1}. {lesson.title}</span><span className="block small-text">{row.text}{lesson.isRequired===false && ', optional'}</span></span>
                        </Button>
                    )
                })}
                </div>
            ))}
        </div>
    )
}
