import {useEffect} from 'react'
import {useParams , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchCourse} from '../store/asyncThunk/courseThunk.ts'
import {fetchLessons} from '../store/asyncThunk/lessonThunk.ts'
import {fetchCourseRevision} from '../store/asyncThunk/reviewThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {hasRole} from '../utils/roles.ts'
import {Tabs} from '../components/common/Tabs.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {CourseHead} from './builder/CourseHead.tsx'
import {LessonsTab} from './builder/LessonsTab.tsx'
import {LiveTab} from './builder/LiveTab.tsx'
import {QuizzesTab} from './builder/QuizzesTab.tsx'
import {AssignmentsTab} from './builder/AssignmentsTab.tsx'
import {ExamsTab} from './builder/ExamsTab.tsx'
import {BatchesTab} from './builder/BatchesTab.tsx'
import {StudentsTab} from './builder/StudentsTab.tsx'
import {ReviewsTab} from './builder/ReviewsTab.tsx'
import {ChangesTab} from './builder/ChangesTab.tsx'

const tabs = [
    {id:'lessons' , label:'Lessons' , icon:'fa-solid fa-circle-play'},
    {id:'live' , label:'Live classes' , icon:'fa-solid fa-video'},
    {id:'quizzes' , label:'Quizzes' , icon:'fa-solid fa-circle-question'},
    {id:'assignments' , label:'Assignments' , icon:'fa-solid fa-file-pen'},
    {id:'exams' , label:'Exams' , icon:'fa-solid fa-graduation-cap'},
    {id:'batches' , label:'Batches' , icon:'fa-solid fa-users'},
    {id:'students' , label:'Students' , icon:'fa-solid fa-user-graduate'},
    {id:'reviews' , label:'Reviews' , icon:'fa-solid fa-star'}
];

export function Builder(){
    const {courseId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {detail , error} = useSelector((state:RootState)=>state.course);
    const {open , changeCount} = useSelector((state:RootState)=>state.revision);
    const token = accessToken ?? '';
    const course = detail?.id===courseId ? detail : null;
    const canEdit = !!course && (course.teacherId===user?.id || hasRole(user?.role , 'admin'));
    const status = course?.status ?? '';
    const hasChanges = open?.courseId===courseId;
    const shownTabs = hasChanges ? [...tabs , {id:'changes' , label:'Changes' , icon:'fa-solid fa-code-compare'}] : tabs;
    const picked = searchParams.get('tab') ?? 'lessons';
    const tab = shownTabs.some((item)=>item.id===picked) ? picked : 'lessons';
    usePageTitle(course?.title ?? 'Course');

    useEffect(()=>{
        const requests = [dispatch(fetchCourse({id:courseId , token})) , dispatch(fetchLessons({id:courseId , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[courseId , token])

    // read again after each saved change , a new course has no changes to wait for
    useEffect(()=>{
        if(!canEdit){
            return;
        }
        const request = dispatch(fetchCourseRevision({id:courseId , token , isMissingFine:true}));
        return ()=>{
            request.abort();
        };
    },[courseId , token , canEdit , status , changeCount])

    if(!course && error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchCourse({id:courseId , token}))}></ErrorState>
    }
    if(!course){
        return <Loader kind="panel"></Loader>
    }
    if(!canEdit){
        return <EmptyState icon="fa-solid fa-lock" title="This Course Belongs to Another Teacher" text="Only its teacher and the admins can open it here."><LinkButton to="/courses" label="Your courses"></LinkButton></EmptyState>
    }
    return(
        <div className="flex flex-col gap-[28px]">
            <CourseHead course={course} revision={hasChanges ? open : null}></CourseHead>
            <Tabs items={shownTabs} activeId={tab} onPick={(id)=>setSearchParams({tab:id})}></Tabs>
            {tab==='lessons' && <LessonsTab course={course}></LessonsTab>}
            {tab==='live' && <LiveTab course={course}></LiveTab>}
            {tab==='quizzes' && <QuizzesTab course={course}></QuizzesTab>}
            {tab==='assignments' && <AssignmentsTab course={course}></AssignmentsTab>}
            {tab==='exams' && <ExamsTab course={course}></ExamsTab>}
            {tab==='batches' && <BatchesTab course={course}></BatchesTab>}
            {tab==='students' && <StudentsTab course={course}></StudentsTab>}
            {tab==='reviews' && <ReviewsTab course={course}></ReviewsTab>}
            {tab==='changes' && open && <ChangesTab course={course} revision={open}></ChangesTab>}
        </div>
    )
}
