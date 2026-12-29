import {countWord , formatLength , formatPrice , levelWord} from '../../utils/format.ts'
import {CourseCover} from '../common/CourseCover.tsx'
import {Rating} from '../common/Rating.tsx'
import {PriceNote} from '../common/PriceNote.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {CourseTile} from './CourseTile.tsx'
import type {CourseCardProps} from '../../interfaces/types.ts'

export function CourseCard({course , aos} : CourseCardProps){
    const facts = [{icon:'fa-solid fa-signal' , text:levelWord(course.level)} , {icon:'fa-solid fa-circle-play' , text:countWord(course.lessonCount , 'lesson')}];
    if(course.totalDurationSeconds > 0){
        facts.push({icon:'fa-solid fa-clock' , text:formatLength(course.totalDurationSeconds)});
    }

    return(
        <div data-aos={aos} data-aos-offset={100} data-aos-duration={1000} data-aos-once={true} className="card-cell flex">
            <CourseTile cover={<CourseCover title={course.title} category={course.category} url={course.thumbnailUrl} isPlain={true}></CourseCover>} title={course.title} to={`/courses/${course.slug}`} facts={facts}
                footer={<><div><p className="card-title">{formatPrice(course.price)}</p><PriceNote price={course.price}></PriceNote></div><span className="ml-auto"><LinkButton to={`/courses/${course.slug}`} label="View" variant="btn-quiet btn-small"></LinkButton></span></>}>
                <p className="small-text truncate">{course.teacher.name}</p>
                <Rating average={course.ratingAverage} count={course.ratingCount}></Rating>
            </CourseTile>
        </div>
    )
}
