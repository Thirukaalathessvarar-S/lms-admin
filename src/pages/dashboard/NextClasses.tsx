import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {formatDateTime , formatLength , glue} from '../../utils/format.ts'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'

export function NextClasses(){
    const {summary , loading , error} = useSelector((state:RootState)=>state.dashboard);
    const classes = summary?.upcomingClasses ?? [];

    if(!loading && error!==''){
        return null;     // the line under To Mark says what did not load
    }
    return(
        <section id="upcoming" className="flex flex-col gap-[20px]">
            <ListHead title="Next Live Classes" count={!loading && classes.length > 0 ? glue(`${classes.length} planned`) : undefined}></ListHead>
            {loading && <Loader kind="list" count={1}></Loader>}
            {!loading && classes.length===0 && <div className="flex flex-col items-start"><p>No class is planned. You plan one on a course page, under Live Classes.</p><LinkButton to="/courses" label="Pick a course" icon="fa-solid fa-arrow-right" variant="tap-link"></LinkButton></div>}
            {!loading && classes.length > 0 &&
                <div className="work-list">
                    {classes.map((item)=>(
                        <div key={item.lessonId} className="list-row">
                            <span className="icon-box"><i className="fa-solid fa-video"></i></span>
                            <div className="list-body">
                                <div className="list-text">
                                    <Link to={`/courses/${item.courseId}?tab=live`} className="tile-link"><span className="card-title line-clamp-2 wrap-anywhere">{item.title}</span></Link>
                                    <p className="small-text wrap-anywhere">{item.courseTitle}</p>
                                    <p className="meta-line">
                                        <span><i className="fa-solid fa-calendar meta-icon"></i> {formatDateTime(item.startsAt)}</span>
                                        <span><i className="fa-solid fa-hourglass-half meta-icon"></i> {formatLength(item.durationMinutes * 60)}</span>
                                    </p>
                                </div>
                                <div className="list-action"><LinkButton to={item.meetingUrl} label={`Start ${shortTitle(item.title)}`} icon="fa-solid fa-video" variant="btn-line" isOutside={true}></LinkButton></div>
                            </div>
                        </div>
                    ))}
                </div>
            }
        </section>
    )
}
