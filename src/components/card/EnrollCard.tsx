import {Link} from 'react-router'
import {formatPrice} from '../../utils/format.ts'
import {loginPath , registerPath} from '../../utils/links.ts'
import useJoinCourse from '../../hooks/UseJoinCourse.ts'
import {CourseCover} from '../common/CourseCover.tsx'
import {Button} from '../common/Button.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {ErrorText} from '../common/ErrorText.tsx'
import {ResendButton} from '../button/ResendButton.tsx'
import type {EnrollCardProps} from '../../interfaces/types.ts'

export function EnrollCard({course} : EnrollCardProps){
    const {accessToken , user , enrollment , isIn , isJoining , joinError , handleJoin} = useJoinCourse(course);
    const coursePath = `/courses/${course.slug}`;

    // one state , one way on
    function renderAction(){
        if(user && user.role!=='student'){
            return <p className="label">Students join the course from this page.</p>
        }
        if(isIn){
            return <LinkButton to={`/learn/${course.id}`} label={enrollment?.status==='completed' ? 'Open the course' : 'Continue learning'} icon="fa-solid fa-circle-play"></LinkButton>
        }
        if(course.price > 0){
            return <p className="label"><i className="fa-solid fa-hourglass-half"></i> Enrolment opens soon</p>
        }
        if(!accessToken){
            return <><LinkButton to={registerPath(coursePath)} label="Join free"></LinkButton><p className="small-text">Have an account? <Link to={loginPath(coursePath)} className="link">Log in</Link></p></>
        }
        if(!user?.isEmailVerified){
            return <><p className="label">Confirm your email first, then join here.</p><div><ResendButton email={user?.email ?? ''}></ResendButton></div></>
        }
        return <Button label={enrollment ? 'Join again for free' : 'Join for free'} isLoading={isJoining} onClick={handleJoin}></Button>
    }

    return(
        <div className="fact-panel">
            <CourseCover title={course.title} category={course.category} url={course.thumbnailUrl} isPlain={true}></CourseCover>
            <p className="stat-number">{formatPrice(course.price)}</p>
            <div className="flex flex-col gap-[12px]">{renderAction()}</div>
            <ErrorText message={joinError}></ErrorText>
        </div>
    )
}
