import {countWord , formatLength} from '../../utils/format.ts'
import {CourseCover} from '../../components/common/CourseCover.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {courseAction} from '../../utils/actionLabel.ts'
import {Meter} from '../../components/common/Meter.tsx'
import type {CourseRowProps} from '../../interfaces/types.ts'

export function CourseRow({course , url , isMain} : CourseRowProps){
    return(
        <div className="list-row">
            <div className="thumb w-[14%] max-md:w-[24%]"><CourseCover title={course.title} category={course.category} url={url} isPlain={true}></CourseCover></div>
            <div className="list-body">
                <div className="list-text">
                    <p title={course.title} className="card-title line-clamp-2">{course.title}</p>
                    <p className="meta-line course-meta">
                        <span><i className="fa-solid fa-user meta-icon"></i> {course.teacherName}</span>
                        <span><i className="fa-solid fa-circle-play meta-icon"></i> {countWord(course.lessonCount , 'lesson')}</span>
                        {course.totalDurationSeconds > 0 && <span><i className="fa-solid fa-clock meta-icon"></i> {formatLength(course.totalDurationSeconds)}</span>}
                    </p>
                    <div className="meta-box w-[70%] mt-[4px]"><Meter percent={course.progressPercent}></Meter></div>
                </div>
                <div className="list-action"><LinkButton to={`/learn/${course.courseId}`} label={courseAction(course.title , course.progressPercent , false , course.lessonCount===0)} variant={isMain ? 'btn btn-main' : 'btn-line'}></LinkButton></div>
            </div>
        </div>
    )
}
