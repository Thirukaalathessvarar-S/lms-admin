import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {formatDateTime} from '../../utils/format.ts'
import {StatBlock} from '../../components/common/StatBlock.tsx'

// reads what the lists below load : my courses and the next live classes
export function TeacherTotals(){
    const mine = useSelector((state:RootState)=>state.course.mine);
    const upcoming = useSelector((state:RootState)=>state.lesson.upcoming);
    const count = (status:string)=>mine.filter((course)=>course.status===status).length;
    const drafts = count('draft');
    const sentBack = count('changes_requested') + count('rejected');
    const live = count('approved');

    return(
        <section id="totals" className="flex max-md:flex-col justify-between items-stretch gap-y-[16px]">
            <div className="w-[32%] max-md:w-[100%] flex flex-col"><StatBlock icon="fa-solid fa-pen" value={drafts + sentBack} label="Need your action" isFilled={true} rows={[{label:'Drafts' , value:drafts} , {label:'Sent back' , value:sentBack}]}></StatBlock></div>
            <div className="w-[32%] max-md:w-[100%] flex flex-col"><StatBlock icon="fa-solid fa-book-open" value={mine.length} label="My courses" rows={[{label:'Live' , value:live} , {label:'Not live' , value:mine.length - live}]}></StatBlock></div>
            <div className="w-[32%] max-md:w-[100%] flex flex-col"><StatBlock icon="fa-solid fa-video" value={upcoming.length} label="Next live classes" rows={[{label:'First one' , value:upcoming[0] ? formatDateTime(upcoming[0].lesson.startsAt) : 'None'}]}></StatBlock></div>
        </section>
    )
}
