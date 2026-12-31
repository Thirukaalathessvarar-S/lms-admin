import {useEffect , useState} from 'react'
import {useParams , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {closeLesson} from '../store/slice/lesson/lessonSlice.ts'
import {fetchCourse} from '../store/asyncThunk/courseThunk.ts'
import {fetchLesson , fetchLessons} from '../store/asyncThunk/lessonThunk.ts'
import {fetchCourseRevision} from '../store/asyncThunk/reviewThunk.ts'
import useListPlace from '../hooks/UseListPlace.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {hasRole} from '../utils/roles.ts'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {FailNote} from '../components/common/FailNote.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Tabs} from '../components/common/Tabs.tsx'
import {LessonFiles} from './lesson/LessonFiles.tsx'
import {LessonForm} from './lesson/LessonForm.tsx'
import {LessonHead} from './lesson/LessonHead.tsx'
import {LessonQuestions} from './lesson/LessonQuestions.tsx'
import type {Lesson} from '../interfaces/types.ts'

const lessonTab = {id:'lesson' , label:'Lesson' , icon:'fa-solid fa-circle-play'};
const otherTabs = [{id:'questions' , label:'Student Questions' , icon:'fa-solid fa-comments'} , {id:'files' , label:'Files' , icon:'fa-solid fa-folder-open'}];
const places = [{name:'tab' , values:['lesson' , 'questions' , 'files']}];

export function LessonEditor(){
    const {courseId = '' , lessonId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [ , setSearchParams] = useSearchParams();
    const {readPlace} = useListPlace(places);
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {detail:savedCourse , error:courseError} = useSelector((state:RootState)=>state.course);
    const {open , checkedId , error:changeError} = useSelector((state:RootState)=>state.revision);
    const {items , listId , loading , detail , error} = useSelector((state:RootState)=>state.lesson);
    const [seenTabs , setSeenTabs] = useState<string[]>([]);
    const token = accessToken ?? '';
    const course = savedCourse?.id===courseId ? savedCourse : null;
    const change = open?.courseId===courseId ? open.lessons.find((item)=>item.id===lessonId) : undefined;
    const isNew = lessonId==='';
    const live = detail?.id===lessonId ? detail : null;
    const lesson = change?.isNew ? {...change.content , id:lessonId , courseId} as unknown as Lesson : live ? {...live , ...change?.content} : null;
    const failText = course ? error || changeError : courseError;
    const isReady = listId===courseId && !loading && course!==null && checkedId===courseId && (isNew || lesson!==null);
    const canOpen = course?.teacherId===user?.id || hasRole(user?.role , 'admin');
    // a live class has no lesson form , it opens with its questions
    const tabs = live?.type==='live' ? otherTabs : [lessonTab , ...otherTabs];
    const picked = readPlace('tab');
    const tab = live && tabs.some((item)=>item.id===picked) ? picked : tabs[0]?.id ?? '';
    const nextOrder = Math.max(0 , ...items.map((item)=>item.order) , ...(open?.lessons ?? []).map((item)=>Number(item.content.order ?? 0))) + 1;
    usePageTitle(`${isNew ? 'New Lesson' : lesson?.title ?? 'Lesson'}${course ? ` | ${course.title}` : ''}`);

    function loadPage(){
        return [dispatch(fetchCourse({id:courseId , token})) , dispatch(fetchLessons({id:courseId , token})) , dispatch(fetchCourseRevision({id:courseId , token , isMissingFine:true}))];
    }

    useEffect(()=>{
        const requests = loadPage();
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[courseId , token])

    useEffect(()=>{
        if(isNew || checkedId!==courseId || change?.isNew){
            return;
        }
        const request = dispatch(fetchLesson({id:lessonId , token}));
        return ()=>{
            request.abort();
        };
    },[lessonId , isNew , checkedId , change?.isNew , token])

    // the next visit reads the lesson again , somebody else may have changed it
    useEffect(()=>{
        return ()=>{
            dispatch(closeLesson());
        };
    },[lessonId])

    // an opened tab stays in place , so what is typed there is kept
    function handlePick(id:string){
        setSeenTabs([...seenTabs , tab , id]);
        setSearchParams({tab:id});
    }

    function handleRetry(){
        loadPage();
        if(!isNew && !change?.isNew){
            dispatch(fetchLesson({id:lessonId , token}));
        }
    }

    if(!isReady && failText!==''){
        return(
            <div className="staff-page">
                <PageHead title={isNew ? 'New Lesson' : 'Lesson'} links={[{to:'/courses' , label:'Courses'}]}></PageHead>
                <div className="flex flex-col items-start gap-[16px]"><FailNote message={failText.startsWith('could not') ? 'The lesson did not load.' : `The lesson did not load. ${failText.charAt(0).toUpperCase()}${failText.slice(1)}.`} onRetry={handleRetry}></FailNote><LinkButton to={`/courses/${courseId}?tab=lessons`} label="See the lessons" variant="btn-line"></LinkButton></div>
            </div>
        )
    }
    if(!isReady){
        return <div className="staff-page"><Loader kind="form" count={5}></Loader></div>
    }
    if(!canOpen){
        return <div className="staff-page"><EmptyState icon="fa-solid fa-lock" title="This Course Belongs to Another Teacher" text="Only its teacher and the admins can open it here."><LinkButton to="/courses" label="See your courses"></LinkButton></EmptyState></div>
    }
    return(
        <div className="staff-page lesson-page">
            <LessonHead course={course} lesson={lesson} change={change} place={items.findIndex((item)=>item.id===lessonId) + 1} isForm={tab==='lesson'}></LessonHead>
            {live && <Tabs items={tabs} activeId={tab} onPick={handlePick}></Tabs>}
            {live?.type!=='live' && <div className={tab==='lesson' ? '' : 'hidden'}><LessonForm courseId={courseId} lesson={lesson} nextOrder={nextOrder}></LessonForm></div>}
            {live && (tab==='questions' || seenTabs.includes('questions')) && <div className={tab==='questions' ? '' : 'hidden'}><LessonQuestions lesson={live}></LessonQuestions></div>}
            {live && (tab==='files' || seenTabs.includes('files')) && <div className={tab==='files' ? '' : 'hidden'}><LessonFiles lessonId={live.id}></LessonFiles></div>}
        </div>
    )
}
