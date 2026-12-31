import {Link , useParams , useSearchParams} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {learnPanels} from '../../constants/learnPanels.ts'

// the slim bar of the lesson page : back to the course , the open lesson or panel and how far the student is
export function LearnHead(){
    const {courseId} = useParams();
    const course = useSelector((state:RootState)=>state.studentCourse.detail);
    const enrollment = useSelector((state:RootState)=>state.studentEnrollment.items.find((item)=>item.courseId===courseId));
    const [searchParams] = useSearchParams();
    const lessons = useSelector((state:RootState)=>state.studentLesson.items);
    const isShown = course?.id===courseId;
    const panel = searchParams.get('panel') ?? '';
    const lesson = lessons.find((item)=>item.id===searchParams.get('lesson'));
    const name = panel!=='' ? learnPanels.find((item)=>item.id===panel)?.label ?? '' : isShown ? lesson?.title ?? '' : '';
    const percent = Math.max(0 , Math.min(100 , Math.floor(enrollment?.progressPercent ?? 0)));

    return(
        <header className="exam-bar on-dark">
            <div className="container exam-bar-inner">
                <div className="flex-1 max-sm:w-[100%] max-sm:flex-none flex items-center gap-[8px] overflow-hidden">
                    <Link to={isShown ? `/courses/${course?.slug}` : '/my-courses'} title={isShown ? 'Back to the course page' : 'My courses'} className="exam-back"><i className="fa-solid fa-arrow-left"></i><span>{isShown ? 'Course page' : 'My courses'}</span></Link>
                    <span className="flex-1 card-title on-dark-title line-clamp-2 max-md:line-clamp-1">{name}</span>
                </div>
                {isShown && enrollment &&
                    <div className="max-sm:w-[100%] flex items-center gap-[12px] max-sm:pb-[6px]">
                        <span className="learn-bar-track"><span className={percent===0 ? 'hidden' : `learn-bar-fill w-[${percent}%]`}></span></span>
                        <p className="font-bold whitespace-nowrap">{percent}%<span className="max-sm:hidden"> of the course</span> done</p>
                    </div>
                }
            </div>
        </header>
    )
}
