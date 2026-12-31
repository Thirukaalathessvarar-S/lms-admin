import {useState} from 'react'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import useAsk from '../../hooks/UseAsk.ts'
import {countWord , formatLength} from '../../utils/format.ts'
import {groupBySection} from '../../utils/sections.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {PreviewModal} from '../../components/modal/PreviewModal.tsx'
import type {PublicLesson} from '../../interfaces/types.ts'

const SHORT_LIST = 8;

export function CourseOutline(){
    const lessons = useSelector((state:RootState)=>state.public.lessons);
    const [isLong , setLong] = useState<boolean>(false);
    const {ask , askItem , openAsk , closeAsk} = useAsk(lessons.length > 0 , (name , id)=>name==='preview' && lessons.some((lesson)=>lesson.id===id));
    const shown = isLong ? lessons : lessons.slice(0 , SHORT_LIST);

    function sectionText(name:string){
        const inside = lessons.filter((lesson)=>(lesson.section ?? '')===name);
        const seconds = inside.reduce((sum , lesson)=>sum + (lesson.durationSeconds ?? 0) , 0);
        return `${countWord(inside.length , 'lesson')}${seconds > 0 ? `, ${formatLength(seconds)}` : ''}`;
    }

    function lessonText(lesson:PublicLesson){
        return lesson.type==='live' ? 'Live class' : `Video, ${formatLength(lesson.durationSeconds)}`;
    }

    return(
        <div className="flex flex-col gap-[20px]">
            <ListHead title="What You Will Do" count={lessons.length > 0 ? countWord(lessons.length , 'lesson') : undefined} text="Join to open all lessons. A lesson with a preview is free to watch now."></ListHead>
            {lessons.length===0 && <EmptyState icon="fa-solid fa-circle-play" title="No Lessons Yet" text="Lessons are being prepared. Join now and start when the first one is here."></EmptyState>}
            {groupBySection(shown , (lesson)=>lesson.section).map((group)=>(
                <div key={group.key} className="flex flex-col gap-[16px]">
                    {group.name!=='' && <div className="flex flex-wrap justify-between items-center gap-x-[12px]"><h3>{group.name}</h3><p className="small-text">{sectionText(group.name)}</p></div>}
                    {group.items.map((lesson)=>(
                        <div key={lesson.id} className="list-row">
                            <span className="icon-box"><i className={lesson.type==='live' ? 'fa-solid fa-video' : 'fa-solid fa-circle-play'}></i></span>
                            <div className="list-body">
                                <div className="list-text"><p className="card-title">{lesson.title}</p><p className="small-text">{lessonText(lesson)}</p></div>
                                {lesson.isFreePreview && lesson.type!=='live' && <div className="list-action"><Button label={`Preview ${shortTitle(lesson.title)}`} icon="fa-solid fa-play" variant="btn-line" onClick={()=>openAsk('preview' , lesson.id)}></Button></div>}
                            </div>
                        </div>
                    ))}
                </div>
            ))}
            {lessons.length > SHORT_LIST && <div><Button label={isLong ? 'Show fewer lessons' : `Show all ${countWord(lessons.length , 'lesson')}`} icon={isLong ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down'} variant="tap-link" onClick={()=>setLong(!isLong)}></Button></div>}
            {ask==='preview' && lessons.some((lesson)=>lesson.id===askItem) && <PreviewModal lessonId={askItem} onClose={closeAsk}></PreviewModal>}
        </div>
    )
}
