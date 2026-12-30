import {useState} from 'react'
import {Link , useParams} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {Button} from '../common/Button.tsx'

// the slim bar of the lesson page : back to the course , its title and how far the student is
export function LearnHead(){
    const {courseId} = useParams();
    const course = useSelector((state:RootState)=>state.studentCourse.detail);
    const enrollment = useSelector((state:RootState)=>state.studentEnrollment.items.find((item)=>item.courseId===courseId));
    const [isWhole , setWhole] = useState<boolean>(false);
    const isShown = course?.id===courseId;
    const percent = Math.max(0 , Math.min(100 , Math.floor(enrollment?.progressPercent ?? 0)));

    return(
        <header className="exam-bar on-dark">
            <div className="container exam-bar-inner">
                <div className="flex-1 max-sm:w-[100%] max-sm:flex-none flex items-center gap-[8px] overflow-hidden">
                    <Link to={isShown ? `/courses/${course?.slug}` : '/my-courses'} title={isShown ? 'Back to the course page' : 'My courses'} className="exam-back"><i className="fa-solid fa-arrow-left"></i><span className="max-sm:hidden">Course page</span></Link>
                    <Button label={isShown ? course?.title ?? '' : 'Course'} title="Show the full title" variant={isWhole ? 'exam-title' : 'exam-title truncate'} onClick={()=>setWhole(!isWhole)}></Button>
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
