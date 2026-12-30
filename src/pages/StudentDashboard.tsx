import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchCourseOutlook , fetchEnrolledCourses , fetchMyEnrollments} from '../store/asyncThunk/enrollmentThunk.ts'
import {fetchStudentSummary} from '../store/asyncThunk/dashboardThunk.ts'
import {studentFetchNotifications} from '../store/asyncThunk/notificationThunk.ts'
import {activeCourseIds} from '../utils/activeCourses.ts'
import {findComing} from '../utils/outlook.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {WelcomeHead} from './dashboard/WelcomeHead.tsx'
import {ComingUp} from './dashboard/ComingUp.tsx'
import {MyNumbers} from './dashboard/MyNumbers.tsx'
import {CourseList} from './dashboard/CourseList.tsx'
import {RecentNews} from './dashboard/RecentNews.tsx'

export function StudentDashboard(){
    usePageTitle('Home');
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , courses , outlooks , loadingOutlook , outlookError , loading , error} = useSelector((state:RootState)=>state.studentEnrollment);
    const idList = activeCourseIds(items).join(',');
    const hasComing = findComing(outlooks , courses).length > 0;
    const isSplit = idList!=='' && (hasComing || loadingOutlook || outlookError!=='');

    useEffect(()=>{
        const requests = [dispatch(fetchMyEnrollments({skip:0 , limit:50 , token})) , dispatch(fetchStudentSummary(token)) , dispatch(studentFetchNotifications({skip:0 , limit:5 , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[token])

    // titles , dates and deadlines of every course the student is taking
    useEffect(()=>{
        if(idList===''){
            return;
        }
        const ids = idList.split(',');
        const requests = [dispatch(fetchEnrolledCourses({ids , token})) , dispatch(fetchCourseOutlook({ids , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[idList , token])

    if(loading && items.length===0){
        return <div className="flex flex-col gap-[24px]"><Loader kind="panel"></Loader><Loader kind="rows" count={3}></Loader></div>
    }
    if(error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchMyEnrollments({skip:0 , limit:50 , token}))}></ErrorState>
    }
    return(
        <div className="student-page">
            <WelcomeHead></WelcomeHead>
            {items.length===0 && <EmptyState icon="fa-solid fa-compass" title="You Have Not Joined a Course Yet" text="Pick one that fits you. Courses open at once."><LinkButton to="/courses" label="Explore courses" variant="btn btn-main"></LinkButton></EmptyState>}
            {items.length > 0 && isSplit &&
                <div className="flex max-lg:flex-col justify-between items-start gap-y-[32px]">
                    <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600} className="w-[63%] max-lg:w-[100%]"><ComingUp></ComingUp></div>
                    <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1600} className="w-[33%] max-lg:w-[100%]"><MyNumbers isWide={false}></MyNumbers></div>
                </div>
            }
            {idList!=='' && <CourseList hasMain={!hasComing}></CourseList>}
            {items.length > 0 && !isSplit && <MyNumbers isWide={true}></MyNumbers>}
            {items.length > 0 && idList==='' && <div><LinkButton to="/courses" label="Explore courses" variant="btn btn-main"></LinkButton></div>}
            <RecentNews></RecentNews>
        </div>
    )
}
