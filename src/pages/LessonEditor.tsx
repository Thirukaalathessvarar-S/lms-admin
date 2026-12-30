import {useEffect} from 'react'
import {useParams , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchCourse} from '../store/asyncThunk/courseThunk.ts'
import {fetchLesson , fetchLessons} from '../store/asyncThunk/lessonThunk.ts'
import {fetchCourseRevision} from '../store/asyncThunk/reviewThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {Breadcrumb} from '../components/common/Breadcrumb.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {Tabs} from '../components/common/Tabs.tsx'
import {LessonForm} from './lesson/LessonForm.tsx'
import {LessonQuestions} from './lesson/LessonQuestions.tsx'
import {LessonFiles} from './lesson/LessonFiles.tsx'
import type {Lesson} from '../interfaces/types.ts'

export function LessonEditor(){
    const {courseId = '' , lessonId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const course = useSelector((state:RootState)=>state.course.detail);
    const open = useSelector((state:RootState)=>state.revision.open);
    const {items , listId , loading , detail , error} = useSelector((state:RootState)=>state.lesson);
    const change = open?.courseId===courseId ? open.lessons.find((item)=>item.id===lessonId) : undefined;
    const isNew = lessonId==='';
    const live = detail?.id===lessonId ? detail : null;
    const lesson = change?.isNew ? {...change.content , id:lessonId , courseId} as unknown as Lesson : live ? {...live , ...change?.content} : null;
    const isReady = listId===courseId && !loading && course?.id===courseId && (isNew || lesson!==null);
    const canAnswer = live!==null;
    // a live class has no lesson form , it opens with its questions
    const firstTab = live?.type==='live' ? 'questions' : 'lesson';
    const tabs = [...(firstTab==='lesson' ? [{id:'lesson' , label:'Lesson' , icon:'fa-solid fa-circle-play'}] : []) , {id:'questions' , label:'Student questions' , icon:'fa-solid fa-comments'} , {id:'files' , label:'Files' , icon:'fa-solid fa-folder-open'}];
    const picked = searchParams.get('tab');
    const tab = canAnswer && tabs.some((item)=>item.id===picked) ? picked : firstTab;
    usePageTitle(isNew ? 'New lesson' : lesson?.title ?? 'Lesson');

    useEffect(()=>{
        const requests = [dispatch(fetchCourse({id:courseId , token})) , dispatch(fetchLessons({id:courseId , token})) , dispatch(fetchCourseRevision({id:courseId , token , isMissingFine:true}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[courseId , token])

    useEffect(()=>{
        if(isNew || change?.isNew){
            return;
        }
        const request = dispatch(fetchLesson({id:lessonId , token}));
        return ()=>{
            request.abort();
        };
    },[lessonId , isNew , change?.isNew , token])

    if(!isReady){
        return error!=='' && !loading ? <ErrorState message={error} onRetry={()=>dispatch(fetchLesson({id:lessonId , token}))}></ErrorState> : <Loader kind="panel"></Loader>
    }
    return(
        <div className="flex flex-col gap-[24px]">
            <Breadcrumb links={[{to:'/courses' , label:'Courses'} , {to:`/courses/${courseId}` , label:course.title}]} current={isNew ? 'New lesson' : lesson?.title ?? ''}></Breadcrumb>
            {canAnswer && <Tabs items={tabs} activeId={tab ?? firstTab} onPick={(id)=>setSearchParams({tab:id})}></Tabs>}
            {tab==='lesson' && <LessonForm courseId={courseId} lesson={lesson} nextOrder={Math.max(0 , ...items.map((item)=>item.order) , ...(open?.lessons ?? []).map((item)=>Number(item.content.order ?? 0))) + 1}></LessonForm>}
            {tab==='questions' && live && <LessonQuestions lesson={live}></LessonQuestions>}
            {tab==='files' && live && <LessonFiles lessonId={live.id}></LessonFiles>}
            {!canAnswer && <p className="small-text">You can add files once the lesson is saved and live.</p>}
        </div>
    )
}
