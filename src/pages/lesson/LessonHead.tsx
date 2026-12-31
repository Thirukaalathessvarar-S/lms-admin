import {formatDateTime , formatLength , glue} from '../../utils/format.ts'
import {Badge} from '../../components/common/Badge.tsx'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import type {LessonHeadProps} from '../../interfaces/types.ts'

// which lesson this is , and when students see what is saved here
export function LessonHead({course , lesson , change , place , isForm} : LessonHeadProps){
    const isLive = lesson?.type==='live';
    const title = lesson?.title ?? 'New Lesson';
    const waits = course.status==='approved' || course.status==='unpublished';
    const note = waits ? 'What you save here waits for an admin before students see it.' : 'Students see it once the course is live.';

    return(
        <section id="lesson-head" className="flex flex-col gap-[10px] max-sm:gap-[4px]">
            <Breadcrumb links={[{to:'/courses' , label:'Courses'} , {to:`/courses/${course.id}?tab=lessons` , label:course.title}]} current={title}></Breadcrumb>
            <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[6px]">
                <h1 className="wrap-anywhere">{title}</h1>
                {change && <StatusBadge status={change.isNew ? 'new_waiting' : 'change_waiting'}></StatusBadge>}
                {lesson?.isDraft && <Badge label="Draft" icon="fa-solid fa-eye-slash" variant="badge-mustard"></Badge>}
            </div>
            {lesson && (place > 0 || isLive) &&
                <p className="meta-line">
                    {place > 0 && <span><i className="fa-solid fa-list-ol meta-icon"></i> {glue(`Lesson ${place}`)}</span>}
                    {isLive && lesson.startsAt && <span><i className="fa-solid fa-calendar meta-icon"></i> {formatDateTime(lesson.startsAt)}</span>}
                    {!isLive && <span><i className="fa-solid fa-clock meta-icon"></i> {formatLength(lesson.durationSeconds)}</span>}
                </p>
            }
            {isLive ? <div className="flex flex-wrap items-center gap-x-[16px]"><p className="small-text">A live class. Its time and link are changed in Live Classes.</p><LinkButton to={`/courses/${course.id}?tab=live`} label="Open live classes" icon="fa-solid fa-video" variant="tap-link"></LinkButton></div>
                : isForm && <p className="small-text">{note}{lesson && change?.isNew ? ' Files and student questions open after that.' : ''}{!lesson ? ' You can add files after the first save.' : ''}</p>}
        </section>
    )
}
