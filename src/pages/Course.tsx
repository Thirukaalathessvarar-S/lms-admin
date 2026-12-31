import {useEffect} from 'react'
import {useParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchPublicCourse} from '../store/asyncThunk/publicThunk.ts'
import {fetchCourseOutlook , fetchLessonQuizzes , fetchMyEnrollments} from '../store/asyncThunk/enrollmentThunk.ts'
import {fetchMyCertificates} from '../store/asyncThunk/certificateThunk.ts'
import {openLessonIds} from '../utils/outlook.ts'
import {isId} from '../utils/links.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {FailNote} from '../components/common/FailNote.tsx'
import {CourseLink} from './links/CourseLink.tsx'
import {CourseHead} from './course/CourseHead.tsx'
import {CourseBody} from './course/CourseBody.tsx'

export function Course(){
    const {slug} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken);
    const isStudent = useSelector((state:RootState)=>state.auth.user?.role==='student');
    const {detail , error} = useSelector((state:RootState)=>state.public);
    const {items , outlooks , loading , error:enrollError} = useSelector((state:RootState)=>state.studentEnrollment);
    const isShown = detail?.slug===slug;
    const courseId = isShown ? detail?.id ?? '' : '';
    const isIn = items.some((item)=>item.courseId===courseId && (item.status==='active' || item.status==='completed'));
    const lessonIds = openLessonIds(outlooks.find((item)=>item.courseId===courseId)?.lessons ?? []).join(',');
    usePageTitle(isShown ? detail?.title ?? '' : 'Course');

    useEffect(()=>{
        if(!slug || isId(slug)){
            return;
        }
        const request = dispatch(fetchPublicCourse(slug));
        return ()=>{
            request.abort();
        };
    },[slug])

    // the enroll button needs to know if the student is already in
    useEffect(()=>{
        if(!token || !isStudent){
            return;
        }
        const request = dispatch(fetchMyEnrollments({skip:0 , limit:50 , token}));
        return ()=>{
            request.abort();
        };
    },[token])

    // a joined course shows the student's own lessons , work and certificate
    useEffect(()=>{
        if(!token || !isIn){
            return;
        }
        const requests = [dispatch(fetchCourseOutlook({ids:[courseId] , token})) , dispatch(fetchMyCertificates({skip:0 , limit:50 , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[courseId , isIn , token])

    useEffect(()=>{
        if(!token || !isIn || lessonIds===''){
            return;
        }
        const request = dispatch(fetchLessonQuizzes({courseId , lessonIds:lessonIds.split(',') , token}));
        return ()=>{
            request.abort();
        };
    },[courseId , isIn , lessonIds , token])

    // emails and notifications link to a course by its id
    if(slug && isId(slug)){
        return <CourseLink courseId={slug}></CourseLink>
    }
    if(error!==''){
        return <div className="container page"><ErrorState message={error==='Course not found' ? 'This course is not available' : error} onRetry={error==='Course not found' ? undefined : ()=>dispatch(fetchPublicCourse(slug ?? ''))}><LinkButton to="/courses" label="Browse courses" variant="btn btn-main"></LinkButton></ErrorState></div>
    }
    // the page waits for the student's own state , so the join button never flashes on a joined course
    if(!isShown || (isStudent && loading && items.length===0)){
        return <div className="container page"><Loader kind="page"></Loader></div>
    }
    return(
        <div className="container page student-page course-page">
            <CourseHead></CourseHead>
            {isStudent && enrollError!=='' && <FailNote message="We could not check if you have joined this course." onRetry={()=>dispatch(fetchMyEnrollments({skip:0 , limit:50 , token:token ?? ''}))}></FailNote>}
            <CourseBody></CourseBody>
        </div>
    )
}
