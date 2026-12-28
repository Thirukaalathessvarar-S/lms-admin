import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchUpcomingClasses} from '../../store/asyncThunk/lessonThunk.ts'
import {formatDateTime} from '../../utils/format.ts'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'

export function UpcomingClasses(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const upcoming = useSelector((state:RootState)=>state.lesson.upcoming);

    useEffect(()=>{
        const request = dispatch(fetchUpcomingClasses(token));
        return ()=>{
            request.abort();
        };
    },[token])

    return(
        <section id="upcoming">
            <SectionHead title="Next Live Classes"></SectionHead>
            <div className="flex flex-col gap-[10px]">
                {upcoming.length===0 && <p>No live class is planned. Add one inside a course.</p>}
                {upcoming.slice(0 , 5).map((item)=>(
                    <div key={item.lesson.id} className="row-card">
                        <div className="w-[70%] max-sm:w-[100%]">
                            <p className="card-title">{item.lesson.title}</p>
                            <p className="small-text">{formatDateTime(item.lesson.startsAt)} · {item.lesson.durationMinutes} min</p>
                            <p className="small-text">{item.courseTitle}</p>
                        </div>
                        <LinkButton to={item.lesson.meetingUrl ?? `/courses/${item.lesson.courseId}?tab=live`} label="Start" icon="fa-solid fa-video" variant="btn btn-small" isOutside={!!item.lesson.meetingUrl}></LinkButton>
                    </div>
                ))}
            </div>
        </section>
    )
}
