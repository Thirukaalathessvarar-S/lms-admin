import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {countWord , formatDate , formatLength , formatPrice , levelWord} from '../../utils/format.ts'
import {loginPath , registerPath} from '../../utils/links.ts'
import useJoinCourse from '../../hooks/UseJoinCourse.ts'
import {CourseCover} from '../common/CourseCover.tsx'
import {Button} from '../common/Button.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {FailNote} from '../common/FailNote.tsx'
import {KeyFacts} from '../common/KeyFacts.tsx'
import {ResendButton} from '../button/ResendButton.tsx'
import type {EnrollCardProps} from '../../interfaces/types.ts'

export function EnrollCard({course} : EnrollCardProps){
    const lessons = useSelector((state:RootState)=>state.public.lessons);
    const {accessToken , user , joinLabel , isJoining , joinError , handleJoin} = useJoinCourse(course);
    const coursePath = `/courses/${course.slug}`;
    const liveCount = lessons.filter((lesson)=>lesson.type==='live').length;
    const facts = [
        {icon:'fa-solid fa-signal' , label:'Level' , value:levelWord(course.level)},
        ...(course.totalDurationSeconds > 0 ? [{icon:'fa-solid fa-clock' , label:'Video length' , value:formatLength(course.totalDurationSeconds)}] : []),
        ...(liveCount > 0 ? [{icon:'fa-solid fa-video' , label:'Live' , value:liveCount===1 ? '1\u00a0class' : `${liveCount}\u00a0classes`}] : []),
        {icon:'fa-solid fa-comments' , label:'Questions' , value:'Ask under every lesson'},
        {icon:'fa-solid fa-award' , label:'Certificate' , value:'After the final step'}
    ];

    // one state , one way on
    function renderAction(){
        if(user && user.role!=='student'){
            return <p className="label">Students join the course from this page.</p>
        }
        if(!accessToken){
            return <><LinkButton to={registerPath(coursePath)} label={joinLabel} variant="btn btn-main"></LinkButton><p className="small-text">Have an account? <Link to={loginPath(coursePath)} className="link">Log in</Link></p></>
        }
        if(!user?.isEmailVerified){
            return <><p className="label">Confirm your email first, then join here.</p><div><ResendButton email={user?.email ?? ''}></ResendButton></div></>
        }
        return <div><Button label={joinLabel} variant="btn btn-main" isLoading={isJoining} onClick={handleJoin}></Button></div>
    }

    return(
        <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1600} className="buy-card">
            <div className="max-lg:order-last max-lg:w-[60%] max-sm:w-[100%]"><CourseCover title={course.title} category={course.category} url={course.thumbnailUrl} isPlain={true}></CourseCover></div>
            <div>
                <p className="stat-number">{formatPrice(course.price)}</p>
                <p className="small-text">For the whole course: {countWord(course.lessonCount , 'lesson')} and the certificate</p>
            </div>
            <div id="join-action" className="flex flex-col gap-[10px]">
                {renderAction()}
                <FailNote message={joinError==='' ? '' : `You did not join the course: ${joinError}.`} onRetry={handleJoin}></FailNote>
                {course.publishedAt && <p className="small-text">Published on {formatDate(course.publishedAt)}</p>}
            </div>
            <KeyFacts facts={facts}></KeyFacts>
        </div>
    )
}
