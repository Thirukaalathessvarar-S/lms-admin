import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import useAsk from '../../hooks/UseAsk.ts'
import {countWord} from '../../utils/format.ts'
import {fullName} from '../../utils/names.ts'
import {openCourses} from '../../utils/openCourses.ts'
import {CourseModal} from '../../components/modal/CourseModal.tsx'
import {Avatar} from '../../components/common/Avatar.tsx'
import {Button} from '../../components/common/Button.tsx'

export function TeacherHead(){
    const user = useSelector((state:RootState)=>state.auth.user);
    const {summary , loading , error} = useSelector((state:RootState)=>state.dashboard);
    const course = useSelector((state:RootState)=>state.course);
    const {ask , openAsk , closeAsk} = useAsk(true , (name)=>name==='new-course');
    const markCount = summary ? summary.marking.examAttempts + summary.marking.submissions : 0;
    const courseCount = openCourses(course.mine).length;
    const isWaiting = loading || course.loading;
    const isFailed = error!=='' || course.error!=='';

    // counts the same items as the two lists under it
    function friendlyLine(){
        if(isWaiting){
            return 'Looking at what your students need today.';
        }
        if(isFailed){
            return 'Some of this page did not load. Press Try again beside it.';
        }
        if(course.mine.length===0){
            return 'Start with a title. Lessons, quizzes and exams come after.';
        }
        if(markCount > 0){
            return `${countWord(markCount , 'answer')} to mark${courseCount > 0 ? ` and ${countWord(courseCount , 'course')} to finish` : ''}. Start with the one that waits longest.`;
        }
        if(courseCount > 0){
            return `Nothing to mark, and ${countWord(courseCount , 'course')} to finish.`;
        }
        return 'Nothing to mark right now. New answers from students show up here.';
    }

    return(
        <section id="welcome" className="flex flex-wrap justify-between items-center gap-[16px]">
            <div className="welcome-head">
                <Avatar name={fullName(user)} url={user?.avatarUrl} isLarge={true}></Avatar>
                <div className="flex-1"><h1>Welcome back, {user?.firstName}</h1><p className="mt-[4px]">{friendlyLine()}</p></div>
            </div>
            <Button label="Create course" icon="fa-solid fa-plus" variant={!isWaiting && !isFailed && markCount===0 && courseCount===0 ? 'btn' : 'btn-line'} onClick={()=>openAsk('new-course')}></Button>
            {ask==='new-course' && <CourseModal course={null} onClose={closeAsk}></CourseModal>}
        </section>
    )
}
