import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {formatDate , formatPrice , levelWord} from '../../utils/format.ts'
import {hasRole} from '../../utils/roles.ts'
import {CourseCover} from '../common/CourseCover.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {Rating} from '../common/Rating.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {CourseLineProps , MenuAction} from '../../interfaces/types.ts'

const stepWords: {[status:string]:string} = {draft:'Continue: ' , changes_requested:'Fix: ' , rejected:'Fix: '};

// one course in the staff list
export function CourseLine({course , isMain , onAsk} : CourseLineProps){
    const user = useSelector((state:RootState)=>state.auth.user);
    const canEdit = course.teacherId===user?.id || hasRole(user?.role , 'admin');
    const name = shortTitle(course.title);
    const actions: MenuAction[] = [{label:'Edit details' , icon:'fa-solid fa-pen' , onPick:()=>onAsk('edit' , course.id)}];
    if(course.status==='approved'){
        actions.push({label:'Unpublish' , icon:'fa-solid fa-eye-slash' , onPick:()=>onAsk('unpublish' , course.id)});
    }
    actions.push({label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>onAsk('delete' , course.id)});

    return(
        <div className="list-row">
            <div className="thumb w-[14%] max-md:w-[24%]"><CourseCover title={course.title} category={course.category} url={course.thumbnailUrl} isPlain={true}></CourseCover></div>
            <div className="list-body">
                <div className="list-text">
                    <Link to={`/courses/${course.id}`} title={course.title} className="tile-link"><span className="card-title line-clamp-2 wrap-anywhere">{course.title}</span></Link>
                    <StatusBadge status={course.status}></StatusBadge>
                    <p className="meta-line">
                        <span><i className="fa-solid fa-shapes meta-icon"></i> {course.category}</span>
                        <span><i className="fa-solid fa-signal meta-icon"></i> {levelWord(course.level)}</span>
                        <span><i className="fa-solid fa-tag meta-icon"></i> {formatPrice(course.price)}</span>
                        <span><i className="fa-solid fa-calendar-plus meta-icon"></i> Created {formatDate(course.createdAt)}</span>
                    </p>
                    <Rating average={course.ratingAverage} count={course.ratingCount}></Rating>
                </div>
                <div className="list-action list-action-stack">
                    <LinkButton to={`/courses/${course.id}`} label={`${stepWords[course.status] ?? 'View '}${name}`} variant={isMain ? 'btn' : 'btn-line'}></LinkButton>
                    {canEdit && <RowMenu title={`More for ${course.title}`} label={`More for ${name}`} actions={actions}></RowMenu>}
                </div>
            </div>
        </div>
    )
}
