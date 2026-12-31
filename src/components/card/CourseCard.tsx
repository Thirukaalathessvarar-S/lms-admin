import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {countWord , formatLength , formatPrice , levelWord} from '../../utils/format.ts'
import {CourseCover} from '../common/CourseCover.tsx'
import {Rating} from '../common/Rating.tsx'
import {shortTitle} from '../../utils/actionLabel.ts'
import {coursePagePath} from '../../utils/links.ts'
import {LinkButton} from '../common/LinkButton.tsx'
import {CourseTile} from './CourseTile.tsx'
import type {CourseCardProps} from '../../interfaces/types.ts'

export function CourseCard({course , aos} : CourseCardProps){
    const path = coursePagePath(useSelector((state:RootState)=>state.auth.user?.role) , course.slug);
    const facts = [{icon:'fa-solid fa-signal' , text:levelWord(course.level)} , {icon:'fa-solid fa-circle-play' , text:countWord(course.lessonCount , 'lesson')}];
    if(course.totalDurationSeconds > 0){
        facts.push({icon:'fa-solid fa-clock' , text:formatLength(course.totalDurationSeconds)});
    }

    return(
        <div data-aos={aos} data-aos-offset={100} data-aos-duration={1000} data-aos-once={true} className="card-cell flex">
            <CourseTile cover={<CourseCover title={course.title} category={course.category} url={course.thumbnailUrl} isPlain={true}></CourseCover>} title={course.title} to={path} facts={facts}
                footer={<div className="w-[100%] flex flex-col items-start gap-[10px]"><p className="card-title">{formatPrice(course.price)}</p><LinkButton to={path} label={`View ${shortTitle(course.title)}`} variant="btn-line"></LinkButton></div>}>
                <p className="small-text truncate">{course.teacher.name}</p>
                <Rating average={course.ratingAverage} count={course.ratingCount}></Rating>
            </CourseTile>
        </div>
    )
}
