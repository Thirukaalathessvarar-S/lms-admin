import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCourseOutlook , fetchLessonQuizzes} from '../../store/asyncThunk/enrollmentThunk.ts'
import {courseOutline} from '../../utils/courseOutline.ts'
import {formatLength} from '../../utils/format.ts'
import {openLessonIds} from '../../utils/outlook.ts'
import {groupBySection} from '../../utils/sections.ts'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {OutlineRow} from './OutlineRow.tsx'
import type {JoinedCourseProps , StudentLesson} from '../../interfaces/types.ts'

// the student's own list , with the quizzes , assignments and exams in their place
export function MyOutline({course} : JoinedCourseProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {outlooks , quizzes , quizError , outlookError} = useSelector((state:RootState)=>state.studentEnrollment);
    const outlook = outlooks.find((item)=>item.courseId===course.id);

    if(outlookError!=='' && !outlook){
        return <div className="flex flex-col gap-[12px]"><ListHead title="Your Lessons"></ListHead><FailNote message="Your lessons did not load." onRetry={()=>dispatch(fetchCourseOutlook({ids:[course.id] , token}))}></FailNote></div>
    }
    if(!outlook){
        return <div className="flex flex-col gap-[12px]"><ListHead title="Your Lessons"></ListHead><Loader kind="rows" count={4}></Loader></div>
    }
    const {lessonGroups , finalItems} = courseOutline(outlook , quizzes);

    function sectionText(lessons:StudentLesson[]){
        const counted = lessons.filter((lesson)=>!lesson.cancelledAt);
        const seconds = counted.reduce((sum , lesson)=>sum + (lesson.durationSeconds ?? 0) , 0);
        return `${counted.filter((lesson)=>lesson.isCompleted).length}/${counted.length}\u00a0done${seconds > 0 ? `, ${formatLength(seconds)}` : ''}`;
    }

    return(
        <div className="flex flex-col gap-[24px]">
            <ListHead title="Your Lessons" text={outlook.lessons.some((lesson)=>lesson.isLocked) ? 'Lessons open one by one, each when you finish the one before.' : undefined}></ListHead>
            {quizError!=='' && <FailNote message="The quizzes did not load, so they are missing from this list." onRetry={()=>dispatch(fetchLessonQuizzes({courseId:course.id , lessonIds:openLessonIds(outlook.lessons) , token}))}></FailNote>}
            {outlook.lessons.length===0 && <EmptyState icon="fa-solid fa-hourglass-half" title="Lessons Are Being Prepared" text="Your teacher has not added a lesson yet. Look again soon."><LinkButton to="/my-courses" label="Back to My Courses" variant="btn-line"></LinkButton></EmptyState>}
            {groupBySection(lessonGroups , (group)=>group.section).map((section)=>(
                <div key={section.key} className="flex flex-col gap-[16px]">
                    <div className="flex flex-wrap justify-between items-center gap-x-[12px]"><h3>{section.name || 'All lessons'}</h3><p className="meter-number">{sectionText(section.items.map((group)=>group.lesson))}</p></div>
                    {section.items.flatMap((group)=>group.items).map((item)=><OutlineRow key={item.id} item={item}></OutlineRow>)}
                </div>
            ))}
            {finalItems.length > 0 && <div className="flex flex-col gap-[16px]"><h3>Course Work</h3>{finalItems.map((item)=><OutlineRow key={item.id} item={item}></OutlineRow>)}</div>}
        </div>
    )
}
