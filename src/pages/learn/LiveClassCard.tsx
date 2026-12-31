import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {studentFetchLesson} from '../../store/asyncThunk/lessonThunk.ts'
import useCountdown from '../../hooks/UseCountdown.ts'
import {formatDay , formatLeft , formatLength} from '../../utils/format.ts'
import {StudentStatusBadge} from '../../components/common/StudentStatusBadge.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {VideoPlayer} from '../../components/common/VideoPlayer.tsx'
import type {StudentLessonProps} from '../../interfaces/types.ts'

const OPENS_BEFORE = 15 * 60 * 1000;     // the api sends the link from then on
const DAY = 24 * 60 * 60;

export function LiveClassCard({lesson} : StudentLessonProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const startTime = new Date(lesson.startsAt ?? 0).getTime();
    const opensAt = new Date(startTime - OPENS_BEFORE).toISOString();
    const endsAt = new Date(startTime + (lesson.durationMinutes ?? 0) * 60 * 1000).toISOString();
    const untilOpen = useCountdown(opensAt , ()=>dispatch(studentFetchLesson({id:lesson.id , token})));
    const untilEnd = useCountdown(endsAt);
    const isOver = untilEnd===0;

    // what the student can do right now
    function renderAction(){
        if(lesson.cancelledAt){
            return <p className="body-text">This class does not take place. Your teacher will tell you about a new time.</p>
        }
        if(isOver){
            return <p className="body-text">{lesson.recordingUrl ? 'The class is over. Watch the recording below.' : 'The class is over. A recording shows here if your teacher adds one.'}</p>
        }
        if(lesson.meetingUrl){
            return <div><LinkButton to={lesson.meetingUrl} label="Join the class" icon="fa-solid fa-video" variant="btn btn-main" isOutside={true}></LinkButton></div>
        }
        if(untilOpen > 0){
            return <p className="body-text">The join link opens 15&nbsp;minutes before the start{untilOpen < DAY && `, in\u00a0${formatLeft(untilOpen).replace('\u00a0left' , '')}`}.</p>
        }
        return <div className="flex flex-col items-start gap-[12px]"><p className="body-text">Your teacher has not added the join link yet.</p><Button label="Look for the link again" icon="fa-solid fa-rotate-right" variant="btn-line" onClick={()=>dispatch(studentFetchLesson({id:lesson.id , token}))}></Button></div>
    }

    return(
        <div className="flex flex-col gap-[20px]">
            <div className="live-card">
                <div className="flex flex-wrap justify-between items-start gap-[12px]">
                    <div className="flex items-start gap-[14px]">
                        <span className="icon-box"><i className="fa-solid fa-video"></i></span>
                        <div className="flex flex-col gap-[4px]">
                            <p className="card-title">Live class</p>
                            <p className="meta-line">
                                <span><i className="fa-solid fa-calendar meta-icon"></i> {lesson.startsAt ? formatDay(lesson.startsAt , true) : 'Time not set'}</span>
                                {(lesson.durationMinutes ?? 0) > 0 && <span><i className="fa-solid fa-hourglass-half meta-icon"></i> {formatLength((lesson.durationMinutes ?? 0) * 60)}</span>}
                            </p>
                        </div>
                    </div>
                    <StudentStatusBadge status={lesson.cancelledAt ? 'cancelled' : isOver ? 'closed' : lesson.meetingUrl ? 'open' : 'scheduled'}></StudentStatusBadge>
                </div>
                {renderAction()}
            </div>
            {lesson.recordingUrl && <VideoPlayer url={lesson.recordingUrl} title={lesson.title} startSeconds={0}></VideoPlayer>}
        </div>
    )
}
