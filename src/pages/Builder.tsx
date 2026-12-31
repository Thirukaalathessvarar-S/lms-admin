import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import {useParams , useSearchParams} from 'react-router'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchCourse} from '../store/asyncThunk/courseThunk.ts'
import {fetchLessons} from '../store/asyncThunk/lessonThunk.ts'
import {fetchCourseRevision} from '../store/asyncThunk/reviewThunk.ts'
import useListPlace from '../hooks/UseListPlace.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {formTitles} from '../constants/courseAsks.ts'
import {headStep} from '../utils/headStep.ts'
import {hasRole} from '../utils/roles.ts'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {FailNote} from '../components/common/FailNote.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Select} from '../components/common/Select.tsx'
import {Tabs} from '../components/common/Tabs.tsx'
import {AssignmentsTab} from './builder/AssignmentsTab.tsx'
import {BatchesTab} from './builder/BatchesTab.tsx'
import {ChangesTab} from './builder/ChangesTab.tsx'
import {CourseHead} from './builder/CourseHead.tsx'
import {ExamsTab} from './builder/ExamsTab.tsx'
import {LessonsTab} from './builder/LessonsTab.tsx'
import {LiveTab} from './builder/LiveTab.tsx'
import {QuizzesTab} from './builder/QuizzesTab.tsx'
import {ReviewsTab} from './builder/ReviewsTab.tsx'
import {StudentsTab} from './builder/StudentsTab.tsx'

const tabs = [
    {id:'lessons' , label:'Lessons' , icon:'fa-solid fa-circle-play'},
    {id:'live' , label:'Live Classes' , icon:'fa-solid fa-video'},
    {id:'quizzes' , label:'Quizzes' , icon:'fa-solid fa-circle-question'},
    {id:'assignments' , label:'Assignments' , icon:'fa-solid fa-file-pen'},
    {id:'exams' , label:'Exams' , icon:'fa-solid fa-graduation-cap'},
    {id:'batches' , label:'Batches' , icon:'fa-solid fa-people-group'},
    {id:'students' , label:'Students' , icon:'fa-solid fa-user-graduate'},
    {id:'reviews' , label:'Reviews' , icon:'fa-solid fa-star'}
];
const changesTab = {id:'changes' , label:'Changes' , icon:'fa-solid fa-code-compare'};
const places = [{name:'tab' , values:[...tabs , changesTab].map((item)=>item.id)}];

export function Builder(){
    const {courseId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {detail , error} = useSelector((state:RootState)=>state.course);
    const {open , changeCount} = useSelector((state:RootState)=>state.revision);
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const {readPlace} = useListPlace(places);
    const token = accessToken ?? '';
    const course = detail?.id===courseId ? detail : null;
    const isAdmin = hasRole(user?.role , 'admin');
    const canEdit = !!course && (course.teacherId===user?.id || isAdmin);
    const status = course?.status ?? '';
    const revision = open?.courseId===courseId ? open : null;
    const shownTabs = revision ? [...tabs , changesTab] : tabs;
    const picked = readPlace('tab');
    const tab = shownTabs.some((item)=>item.id===picked) ? picked : 'lessons';
    // a course without a video is not ready to go out , so adding one stays the main step
    const isStepMain = !!course && headStep(course , revision , isAdmin)!==null && lessons.some((lesson)=>lesson.type==='video');
    const addLook = isStepMain ? 'btn-line' : 'btn';
    const formTitle = formTitles[searchParams.get('ask') ?? ''];
    const isFormOpen = formTitle!==undefined;
    usePageTitle(course ? `${isFormOpen ? `${formTitle} | ` : ''}${course.title}${isFormOpen ? '' : ' | Courses'}` : 'Course');

    function loadCourse(){
        return [dispatch(fetchCourse({id:courseId , token})) , dispatch(fetchLessons({id:courseId , token}))];
    }

    useEffect(()=>{
        const requests = loadCourse();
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
        return(
            <div className="staff-page">
                <PageHead title="Course" links={[{to:'/courses' , label:'Courses'}]}></PageHead>
                <div className="flex flex-col items-start gap-[16px]"><FailNote message={error.startsWith('could not') ? 'The course did not load.' : `The course did not load. ${error.charAt(0).toUpperCase()}${error.slice(1)}.`} onRetry={loadCourse}></FailNote><LinkButton to="/courses" label="See your courses" variant="btn-line"></LinkButton></div>
            </div>
        )
    }
    if(!course){
        return <div className="staff-page"><Loader kind="record"></Loader></div>
    }
    if(!canEdit){
        return <div className="staff-page"><EmptyState icon="fa-solid fa-lock" title="This Course Belongs to Another Teacher" text="Only its teacher and the admins can open it here."><LinkButton to="/courses" label="See your courses"></LinkButton></EmptyState></div>
    }
    return(
        <div className="staff-page course-page">
            {!isFormOpen && <CourseHead course={course} revision={revision} isStepMain={isStepMain}></CourseHead>}
            {!isFormOpen &&
                <>
                    <div className="max-lg:hidden"><Tabs items={shownTabs} activeId={tab} onPick={(id)=>setSearchParams({tab:id})}></Tabs></div>
                    <div className="hidden max-lg:block w-[60%] max-sm:w-[100%]"><Select key={tab} label={`Part of the course, ${shownTabs.length} in all`} name="tab" options={shownTabs.map((item)=>({value:item.id , label:item.label}))} defaultValue={tab} onChange={(id)=>setSearchParams({tab:id})}></Select></div>
                </>
            }
            {tab==='lessons' && <LessonsTab course={course} addLook={addLook}></LessonsTab>}
            {tab==='live' && <LiveTab course={course} addLook={addLook}></LiveTab>}
            {tab==='quizzes' && <QuizzesTab course={course} addLook={addLook}></QuizzesTab>}
            {tab==='assignments' && <AssignmentsTab course={course} addLook={addLook}></AssignmentsTab>}
            {tab==='exams' && <ExamsTab course={course} addLook={addLook}></ExamsTab>}
            {tab==='batches' && <BatchesTab course={course} addLook={addLook}></BatchesTab>}
            {tab==='students' && <StudentsTab course={course} addLook={addLook}></StudentsTab>}
            {tab==='reviews' && <ReviewsTab course={course} addLook={addLook}></ReviewsTab>}
            {tab==='changes' && revision && <ChangesTab course={course} revision={revision}></ChangesTab>}
        </div>
    )
}
