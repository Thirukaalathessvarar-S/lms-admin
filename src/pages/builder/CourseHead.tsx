import {useNavigate} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import useAsk from '../../hooks/UseAsk.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {formatDate , formatPrice , levelWord} from '../../utils/format.ts'
import {headStep} from '../../utils/headStep.ts'
import {hasRole} from '../../utils/roles.ts'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import {Button} from '../../components/common/Button.tsx'
import {CourseCover} from '../../components/common/CourseCover.tsx'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {CourseHeadAsk} from './CourseHeadAsk.tsx'
import type {CourseHeadProps , MenuAction} from '../../interfaces/types.ts'

export function CourseHead({course , revision , isStepMain} : CourseHeadProps){
    const user = useSelector((state:RootState)=>state.auth.user);
    const navigate = useNavigate();
    const isAdmin = hasRole(user?.role , 'admin');
    const step = headStep(course , revision , isAdmin);
    const isLive = course.status==='approved';
    const canJudge = course.status==='pending' && isAdmin;
    const allowed = ['edit-course' , step?.ask ?? '' , isLive ? 'unpublish-course' : '' , ...(canJudge ? ['reject-course' , 'note-course'] : [])];
    const {ask , openAsk , closeAsk} = useAsk(true , (name)=>!headAsks.includes(name) || allowed.includes(name));
    const note = isLive ? null : course.reviewNote;
    const actions: MenuAction[] = [{label:'Edit details' , icon:'fa-solid fa-pen' , onPick:()=>openAsk('edit-course')}];
    if(isLive){
        actions.push({label:'See it as a student' , icon:'fa-solid fa-arrow-up-right-from-square' , onPick:()=>navigate(`/course-page/${course.slug}`)} , {label:'Unpublish' , icon:'fa-solid fa-eye-slash' , onPick:()=>openAsk('unpublish-course')});
    }
    if(canJudge){
        actions.push({label:'Ask for changes' , icon:'fa-solid fa-comment-dots' , onPick:()=>openAsk('note-course')} , {label:'Reject' , icon:'fa-solid fa-circle-xmark' , onPick:()=>openAsk('reject-course')});
    }

    return(
        <section id="course-head" className="flex flex-col gap-[14px] max-sm:gap-[8px]">
            <div className="flex justify-between items-center">
                <Breadcrumb links={[{to:'/courses' , label:'Courses'}]} current={course.title}></Breadcrumb>
                <div className="hidden max-md:block"><RowMenu title="More for this course" label="More for this course" actions={actions}></RowMenu></div>
            </div>
            <div className="flex max-md:flex-col justify-between items-center max-md:items-start gap-x-[24px] gap-y-[8px]">
                <div className="flex-1 flex items-center gap-[20px]">
                    <div className="thumb w-[18%] max-md:hidden"><CourseCover title={course.title} category={course.category} url={course.thumbnailUrl} isPlain={true}></CourseCover></div>
                    <div className="flex-1 flex flex-col items-start gap-[6px]">
                        <h1 className="wrap-anywhere">{course.title}</h1>
                        <div className="flex flex-col max-sm:flex-row max-sm:flex-wrap items-start max-sm:items-center gap-x-[14px] gap-y-[6px]">
                            <StatusBadge status={course.status}></StatusBadge>
                            <p className="meta-line">
                                <span className="max-sm:hidden"><i className="fa-solid fa-shapes meta-icon"></i> {course.category}</span>
                                <span><i className="fa-solid fa-signal meta-icon"></i> {levelWord(course.level)}</span>
                                <span><i className="fa-solid fa-tag meta-icon"></i> {formatPrice(course.price)}</span>
                                <span className="max-sm:hidden"><i className="fa-solid fa-calendar-plus meta-icon"></i> Created {formatDate(course.createdAt)}</span>
                            </p>
                        </div>
                    </div>
                </div>
                <div className="btn-group">
                    {step && <Button label={step.label} icon={step.icon} variant={isStepMain ? 'btn' : 'btn-line'} onClick={()=>openAsk(step.ask)}></Button>}
                    <div className="max-md:hidden"><RowMenu title="More for this course" label="More for this course" actions={actions}></RowMenu></div>
                </div>
            </div>
            {course.status==='pending' && !isAdmin && <p className="label"><i className="fa-solid fa-circle-info"></i> An admin looks at it next. You get a message when they decide.</p>}
            {revision?.status==='pending' && !isAdmin && <p className="label"><i className="fa-solid fa-circle-info"></i> Your changes are with an admin. Students see the course as it was.</p>}
            {note && <div className="flex items-start gap-[14px]"><span className="icon-box"><i className="fa-solid fa-comment-dots"></i></span><div className="flex-1"><p className="label">Note from the admin</p><p className="wrap-anywhere whitespace-pre-line">{note}</p></div></div>}
            <CourseHeadAsk ask={ask} course={course} revision={revision} onClose={closeAsk}></CourseHeadAsk>
        </section>
    )
}
