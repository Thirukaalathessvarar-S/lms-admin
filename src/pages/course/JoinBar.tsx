import {formatPrice} from '../../utils/format.ts'
import {registerPath} from '../../utils/links.ts'
import useIsPassed from '../../hooks/UseIsPassed.ts'
import useJoinCourse from '../../hooks/UseJoinCourse.ts'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import type {EnrollCardProps} from '../../interfaces/types.ts'

// small screens only : the same button again , once the one in the card has scrolled away
export function JoinBar({course} : EnrollCardProps){
    const {accessToken , user , joinLabel , isJoining , joinError , handleJoin} = useJoinCourse(course);
    const isPassed = useIsPassed('join-action');
    const isUnverified = accessToken && !user?.isEmailVerified;
    const isStaff = user && user.role!=='student';

    if(!isPassed || isUnverified || isStaff){
        return null;
    }
    return(
        <div className="container join-bar">
            <div className="flex-1 flex flex-col"><p className="card-title">{formatPrice(course.price)}</p><FailNote message={joinError==='' ? '' : `You did not join: ${joinError}.`}></FailNote></div>
            {accessToken ? <Button label={joinLabel} variant="btn btn-main" isLoading={isJoining} onClick={handleJoin}></Button> : <LinkButton to={registerPath(`/courses/${course.slug}`)} label={joinLabel} variant="btn btn-main"></LinkButton>}
        </div>
    )
}
