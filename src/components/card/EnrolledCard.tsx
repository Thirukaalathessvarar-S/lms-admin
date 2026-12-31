import {formatDate , levelWord} from '../../utils/format.ts'
import {courseAction , shortTitle} from '../../utils/actionLabel.ts'
import {CourseCover} from '../common/CourseCover.tsx'
import {Meter} from '../common/Meter.tsx'
import {StudentStatusBadge} from '../common/StudentStatusBadge.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {CourseTile} from './CourseTile.tsx'
import type {EnrolledCardProps} from '../../interfaces/types.ts'

export function EnrolledCard({enrollment , course , isMain , onLeave} : EnrolledCardProps){
    const isOpen = enrollment.status==='active' || enrollment.status==='completed';
    const title = course===null ? 'Course not available' : course?.title ?? 'Loading';
    const canLeave = enrollment.status==='active' && enrollment.type==='free';
    const facts = course ? [{icon:'fa-solid fa-shapes' , text:course.category} , {icon:'fa-solid fa-signal' , text:levelWord(course.level)}] : [];
    let footer = null;
    if(course){
        footer = isOpen ? <><LinkButton to={`/learn/${enrollment.courseId}`} label={courseAction(title , enrollment.progressPercent , enrollment.status==='completed')} variant={isMain ? 'btn btn-main' : 'btn-line'}></LinkButton>{canLeave && <RowMenu title={`More for ${title}`} label={`More for ${shortTitle(title)}`} actions={[{label:'Leave course' , icon:'fa-solid fa-right-from-bracket' , onPick:onLeave}]}></RowMenu>}</> : <LinkButton to={`/courses/${course.slug}`} label="Course page" variant="btn-line"></LinkButton>;
    }

    return(
        <div className="w-[32%] max-xl:w-[49%] max-sm:w-[100%] flex">
            <CourseTile cover={<CourseCover title={title} category={course?.category ?? ''} url={course?.thumbnailUrl} isPlain={true}></CourseCover>} title={title} facts={facts} footer={footer}>
                <div className="flex justify-between items-center gap-[8px]">
                    <StudentStatusBadge status={enrollment.status}></StudentStatusBadge>
                </div>
                <Meter percent={enrollment.progressPercent}></Meter>
                {enrollment.completedAt && <p className="small-text">Completed on {formatDate(enrollment.completedAt)}</p>}
                {!enrollment.completedAt && enrollment.expiresAt && <p className="small-text">{enrollment.status==='expired' ? 'Your time in this course ended on' : 'Open until'} {formatDate(enrollment.expiresAt)}</p>}
                {enrollment.status==='cancelled' && <p className="small-text">You are not in this course any more.</p>}
            </CourseTile>
        </div>
    )
}
