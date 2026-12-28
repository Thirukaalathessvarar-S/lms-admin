import {Navigate , useParams} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../store/store.ts'
import {hasRole} from '../utils/roles.ts'

// a new review waits for an admin , an approved one is read by the teacher
export function ReviewsLink(){
    const {courseId} = useParams();
    const role = useSelector((state:RootState)=>state.auth.user?.role);
    return <Navigate to={hasRole(role , 'admin') ? '/approvals?tab=reviews' : `/courses/${courseId}?tab=reviews`} replace={true}></Navigate>
}
