import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {formatDateTime} from '../../utils/format.ts'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Panel} from '../../components/common/Panel.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'

export function UpcomingClasses(){
    const summary = useSelector((state:RootState)=>state.dashboard.summary);
    const classes = summary?.upcomingClasses ?? [];

    return(
        <Panel id="upcoming" title="Next Live Classes">
            <div className="flex flex-col gap-[10px]">
                {classes.length===0 && <EmptyState icon="fa-solid fa-video" title="No Class Planned" text="Live classes you schedule show up here."></EmptyState>}
                {classes.map((item)=>(
                    <div key={item.lessonId} className="row-card">
                        <div className="w-[64%] max-sm:w-[100%]">
                            <Link to={`/courses/${item.courseId}?tab=live`} className="card-title link wrap-anywhere">{item.title}</Link>
                            <p className="small-text">{formatDateTime(item.startsAt)} · {item.durationMinutes} min</p>
                            <p className="small-text wrap-anywhere">{item.courseTitle}</p>
                        </div>
                        <LinkButton to={item.meetingUrl} label="Start" icon="fa-solid fa-video" variant="btn btn-small" isOutside={true}></LinkButton>
                    </div>
                ))}
            </div>
        </Panel>
    )
}
