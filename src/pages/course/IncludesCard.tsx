import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {countWord , formatLength , levelWord} from '../../utils/format.ts'
import {Panel} from '../../components/common/Panel.tsx'
import type {EnrollCardProps} from '../../interfaces/types.ts'

export function IncludesCard({course} : EnrollCardProps){
    const lessons = useSelector((state:RootState)=>state.public.lessons);
    const videoCount = lessons.filter((lesson)=>lesson.type!=='live').length;
    const liveCount = lessons.filter((lesson)=>lesson.type==='live').length;
    const items = [
        {icon:'fa-solid fa-circle-play' , text:`${countWord(lessons.length > 0 ? videoCount : course.lessonCount , 'video lesson')}, ${formatLength(course.totalDurationSeconds)}`},
        ...(liveCount > 0 ? [{icon:'fa-solid fa-video' , text:`${liveCount} ${liveCount===1 ? 'live class' : 'live classes'} with the teacher`}] : []),
        {icon:'fa-solid fa-comments' , text:'Ask questions under every lesson'},
        {icon:'fa-solid fa-signal' , text:`${levelWord(course.level)} level`},
        {icon:'fa-solid fa-award' , text:'Certificate after the final step'}
    ];

    return(
        <Panel title="This Course Includes">
            <ul className="flex flex-col gap-[10px] small-text">
                {items.map((item)=><li key={item.text} className="flex items-start gap-[10px]"><i className={`${item.icon} fa-fw meta-icon mt-[4px]`}></i>{item.text}</li>)}
            </ul>
        </Panel>
    )
}
