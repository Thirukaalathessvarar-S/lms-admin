import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {countWord , formatDate} from '../../utils/format.ts'
import {Panel} from '../../components/common/Panel.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {DashboardRow} from '../../components/card/DashboardRow.tsx'
import type {AttentionCourse} from '../../interfaces/types.ts'

function reasonText(course:AttentionCourse){
    const words = {
        low_rated:`Rated ${course.ratingAverage.toFixed(1)} from ${countWord(course.ratingCount , 'review')}`,
        dropping_out:`${countWord(course.lostCount , 'student')} left or went quiet`,
        no_enrollments:`No students since ${formatDate(course.publishedAt)}`
    };
    return course.reasons.map((reason)=>words[reason]).join(' · ');
}

export function NeedsAttention(){
    const attention = useSelector((state:RootState)=>state.dashboard.summary?.needsAttention);

    if(!attention){
        return null;
    }
    const more = attention.total - attention.items.length;

    return(
        <Panel id="attention" title="Needs Attention">
            {attention.total===0 && <EmptyState icon="fa-solid fa-circle-check" title="All Looks Fine" text="Every live course is doing well."></EmptyState>}
            {attention.total > 0 &&
                <div className="flex flex-col gap-[10px]">
                    {attention.items.map((course)=><DashboardRow key={course.courseId} to={`/courses/${course.courseId}?tab=${course.reasons.includes('low_rated') ? 'reviews' : 'students'}`} title={course.title} text={reasonText(course)}></DashboardRow>)}
                    {more > 0 && <p className="small-text">and {more} more</p>}
                </div>
            }
        </Panel>
    )
}
