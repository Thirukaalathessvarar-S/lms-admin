import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchStudentSummary} from '../../store/asyncThunk/dashboardThunk.ts'
import {activeEnrollments , averageProgress} from '../../utils/activeCourses.ts'
import {countWord , formatHours} from '../../utils/format.ts'
import {Badge} from '../../components/common/Badge.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ProgressRing} from '../../components/common/ProgressRing.tsx'
import {StatBlock} from '../../components/common/StatBlock.tsx'

export function StudentWelcomeBanner(){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {items , courses} = useSelector((state:RootState)=>state.studentEnrollment);
    const {summary , error} = useSelector((state:RootState)=>state.studentSummary);
    const last = activeEnrollments(items)[0];
    const lastTitle = last && courses[last.courseId]?.title;
    const hasCourses = items.length > 0;
    const startText = hasCourses ? 'Pick your next course.' : 'Find a course and start with the first lesson.';
    const lessonsThisWeek = summary?.lessonsThisWeek ?? 0;
    const averageScore = summary?.averageScorePercent ?? null;
    const stats = [
        {icon:'fa-solid fa-clock' , label:'Learning time' , value:summary ? formatHours(summary.watchedSeconds) : '-'},
        {icon:'fa-solid fa-clipboard-check' , label:'Test average' , value:averageScore===null ? '-' : `${averageScore}%`},
        {icon:'fa-solid fa-circle-check' , label:'Courses done' , value:items.filter((item)=>item.status==='completed').length}
    ];

    return(
        <section id="welcome" className="flex max-md:flex-col justify-between gap-[32px] max-lg:gap-[24px]">
            <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600} className="flex-1 flex flex-col justify-center gap-[28px] max-lg:gap-[20px]">
                <div className="flex max-xl:flex-col justify-between items-center max-xl:items-start gap-[16px]">
                    <div>
                        <h1>Welcome back, {user?.firstName}</h1>
                        <p className="mt-[6px]">{last ? `Go on with ${lastTitle ?? 'your last course'}.` : startText}</p>
                    </div>
                    {hasCourses &&
                        <div className="shrink-0">
                            {last ? <LinkButton to={`/learn/${last.courseId}`} label="Continue" icon="fa-solid fa-circle-play"></LinkButton> : <LinkButton to="/courses" label="Explore courses" icon="fa-solid fa-compass"></LinkButton>}
                        </div>
                    }
                </div>
                {hasCourses &&
                    <div className="flex justify-between gap-[12px]">
                        {stats.map((stat)=><div key={stat.label} className="w-[32%]"><StatBlock icon={stat.icon} value={stat.value} label={stat.label} isCompact={true} isPlain={true}></StatBlock></div>)}
                    </div>
                }
                {hasCourses && error!=='' && <p className="caption">Your numbers did not load. <Button label="Try again" variant="btn-text" onClick={()=>dispatch(fetchStudentSummary(accessToken ?? ''))}></Button></p>}
            </div>
            {hasCourses &&
                <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1600} className="welcome-progress welcome-line">
                    <div className="flex flex-col items-start gap-[6px]">
                        <h3>Your Progress</h3>
                        <p className="small-text">Across all your courses</p>
                        {lessonsThisWeek > 0 && <div className="mt-[10px]"><Badge label={`+${countWord(lessonsThisWeek , 'lesson')} this week`} icon="fa-solid fa-arrow-trend-up" variant="badge-green"></Badge></div>}
                    </div>
                    <div className="welcome-ring"><ProgressRing percent={averageProgress(items)} label="Done"></ProgressRing></div>
                </div>
            }
        </section>
    )
}
