import {formatPrice} from '../../utils/format.ts'
import {registerPath} from '../../utils/links.ts'
import useJoinCourse from '../../hooks/UseJoinCourse.ts'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ErrorText} from '../../components/common/ErrorText.tsx'
import {PriceNote} from '../../components/common/PriceNote.tsx'
import type {EnrollCardProps} from '../../interfaces/types.ts'

// phones only : the price and the main button stay at the bottom while the student reads the course
export function JoinBar({course} : EnrollCardProps){
    const {accessToken , user , enrollment , isIn , isJoining , joinError , handleJoin} = useJoinCourse(course);
    const isUnverified = accessToken && !user?.isEmailVerified && !isIn;

    const isStaff = user && user.role!=='student';

    if(isUnverified || isStaff){
        return null;
    }
    return(
        <div className="container join-bar">
            <div className="flex flex-col"><p className="card-title">{formatPrice(course.price)}</p><PriceNote price={course.price}></PriceNote><ErrorText message={joinError}></ErrorText></div>
            {isIn ?
                <LinkButton to={`/learn/${course.id}`} label={enrollment?.status==='completed' ? 'Open the course' : 'Continue'} variant="btn btn-small whitespace-nowrap"></LinkButton>
                : accessToken ?
                    <Button label="Join course" variant="btn btn-small whitespace-nowrap" isLoading={isJoining} onClick={handleJoin}></Button>
                    : <LinkButton to={registerPath(`/courses/${course.slug}`)} label="Join course" variant="btn btn-small whitespace-nowrap"></LinkButton>
            }
        </div>
    )
}
