import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {EnrollCard} from '../../components/card/EnrollCard.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {CourseOutline} from './CourseOutline.tsx'
import {TeacherCard} from './TeacherCard.tsx'
import {CourseReviews} from './CourseReviews.tsx'
import {JoinBar} from './JoinBar.tsx'
import {MyOutline} from './MyOutline.tsx'
import {MyProgress} from './MyProgress.tsx'

// before joining the page sells the course , after it the page shows the student's own place in it
export function CourseBody(){
    const course = useSelector((state:RootState)=>state.public.detail);
    const enrollment = useSelector((state:RootState)=>state.studentEnrollment.items.find((item)=>item.courseId===course?.id && (item.status==='active' || item.status==='completed')));

    if(!course){
        return null;
    }
    return(
        <section id="course-body">
            <div className="flex max-lg:flex-col-reverse justify-between items-start gap-y-[32px]">
                <div className="w-[62%] max-lg:w-[100%] flex flex-col gap-[40px]">
                    {enrollment && <MyOutline course={course} enrollment={enrollment}></MyOutline>}
                    <div className="flex flex-col gap-[12px]">
                        <ListHead title="About This Course"></ListHead>
                        <p className="whitespace-pre-line wrap-anywhere body-text">{course.description}</p>
                    </div>
                    {!enrollment && <CourseOutline></CourseOutline>}
                    <TeacherCard></TeacherCard>
                    <CourseReviews></CourseReviews>
                </div>
                <div className="w-[33%] max-lg:w-[100%] sticky top-[96px] max-lg:static">
                    {enrollment ? <MyProgress course={course} enrollment={enrollment}></MyProgress> : <EnrollCard course={course}></EnrollCard>}
                </div>
            </div>
            {!enrollment && <JoinBar course={course}></JoinBar>}
        </section>
    )
}
