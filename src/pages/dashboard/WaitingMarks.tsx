import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {countWord , timeAgo} from '../../utils/format.ts'
import {Panel} from '../../components/common/Panel.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {DashboardRow} from '../../components/card/DashboardRow.tsx'

export function WaitingMarks(){
    const marking = useSelector((state:RootState)=>state.dashboard.summary?.marking);

    if(!marking){
        return null;
    }
    const total = marking.examAttempts + marking.submissions;
    const more = total - marking.items.length;

    return(
        <Panel id="marking" title="Waiting to Be Marked" text={total > 0 ? `${countWord(marking.examAttempts , 'exam')} · ${countWord(marking.submissions , 'assignment')}` : undefined}>
            {total===0 && <EmptyState icon="fa-solid fa-clipboard-check" title="Nothing to Mark" text="Exams and assignments that students send show up here."></EmptyState>}
            {total > 0 &&
                <div className="flex flex-col gap-[10px]">
                    {marking.items.map((item)=><DashboardRow key={item.id} to={item.kind==='exam' ? `/exam-attempts/${item.id}` : `/submissions/${item.id}`} title={item.title} text={`${item.studentName} · ${item.courseTitle} · ${timeAgo(item.submittedAt)}`}></DashboardRow>)}
                    {more > 0 && <p className="small-text">and {more} more</p>}
                </div>
            }
        </Panel>
    )
}
